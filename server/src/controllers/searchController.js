import { logSearchQuery } from '../models/searchHistoryModel.js';
import { findOrCreateTopic } from '../models/topicModel.js';
import { addInterest, getUserInterests } from '../models/interestModel.js';
import { cacheVideos, getCachedVideosByTopic } from '../models/videoModel.js';
import { searchYouTubeEducationalVideos } from '../services/youtubeService.js';
import { getFocusSettingsByUserId } from '../models/focusSettingsModel.js';
import { isShortVideo } from '../utils/videoUtils.js';

export const handleSearch = async (req, res) => {
  try {
    const { q } = req.query;
    const userId = req.user.id;

    if (!q || !q.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Search query parameter "q" is required.' }
      });
    }

    const rawQuery = q.trim();

    // Fetch user focus control preferences
    const focusSettings = await getFocusSettingsByUserId(userId);
    const hideShorts = Boolean(focusSettings?.hide_shorts);

    // 1. Log search history
    await logSearchQuery(userId, rawQuery);

    // 2. Find or create topic (normalized)
    const topic = await findOrCreateTopic(rawQuery);

    // 3. Add to user's explicit learning interests
    await addInterest(userId, topic.id);

    // 4. Fetch real YouTube search results or cached metadata
    let videos = await getCachedVideosByTopic(topic.id);

    let apiWarning = null;

    if (videos.length < 3) {
      try {
        const fetchedVideos = await searchYouTubeEducationalVideos(rawQuery, topic.id);
        if (fetchedVideos && fetchedVideos.length > 0) {
          await cacheVideos(fetchedVideos);
          videos = await getCachedVideosByTopic(topic.id);
        }
      } catch (apiErr) {
        console.warn('YouTube API call in searchController failed:', apiErr.message);
        if (apiErr.message === 'YOUTUBE_API_KEY_MISSING') {
          apiWarning = 'YouTube Data API key is not configured in server/.env. Please configure a valid YOUTUBE_API_KEY to fetch live results.';
        } else if (apiErr.message === 'YOUTUBE_QUOTA_EXCEEDED') {
          apiWarning = 'YouTube Data API daily quota limit exceeded. Please try again later.';
        } else {
          apiWarning = 'Unable to load YouTube search results right now. Please try again.';
        }
      }
    }

    // 5. Apply Focus Setting: Filter out short-form videos if hide_shorts is active
    if (hideShorts) {
      videos = videos.filter(v => !isShortVideo(v));
    }

    // 6. Restrict results strictly to TOP 3 RELEVANT YOUTUBE RESULTS
    const top3Videos = videos.slice(0, 3);

    // 7. Get user's updated active interests list
    const updatedInterests = await getUserInterests(userId);

    return res.json({
      success: true,
      data: {
        query: rawQuery,
        topic,
        videos: top3Videos,
        userInterests: updatedInterests,
        apiWarning
      }
    });
  } catch (error) {
    console.error('Search Controller Error:', error);
    return res.status(500).json({
      success: false,
      error: { message: 'Server error while performing search.' }
    });
  }
};
