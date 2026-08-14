import { getUserInterests } from '../models/interestModel.js';
import { getFeedVideosForTopicIds, getCachedVideosByTopic, cacheVideos } from '../models/videoModel.js';
import { searchYouTubeEducationalVideos } from '../services/youtubeService.js';
import { getFocusSettingsByUserId } from '../models/focusSettingsModel.js';
import { isShortVideo } from '../utils/videoUtils.js';

export const getPersonalizedFeed = async (req, res) => {
  try {
    const userId = req.user.id;
    const { topicId } = req.query;

    // Fetch user focus control preferences
    const focusSettings = await getFocusSettingsByUserId(userId);
    const hideShorts = Boolean(focusSettings?.hide_shorts);

    // 1. Fetch user's explicit learning interests
    const userInterests = await getUserInterests(userId);

    // 2. If user has no interests, return empty feed state
    if (!userInterests || userInterests.length === 0) {
      return res.json({
        success: true,
        data: {
          hasInterests: false,
          userInterests: [],
          sections: [],
          message: 'Your learning space is empty. Search for an educational topic to start learning!'
        }
      });
    }

    // 3. Extract allowed topic IDs
    let allowedTopicIds = userInterests.map(i => i.topic_id);

    if (topicId) {
      const parsedTopicId = parseInt(topicId, 10);
      if (allowedTopicIds.includes(parsedTopicId)) {
        allowedTopicIds = [parsedTopicId];
      } else {
        return res.status(403).json({
          success: false,
          error: { message: 'Access denied. Topic not in your learning space.' }
        });
      }
    }

    // 4. Ensure each allowed interest topic has YouTube videos cached
    for (const interest of userInterests) {
      if (allowedTopicIds.includes(interest.topic_id)) {
        let topicVideos = await getCachedVideosByTopic(interest.topic_id);
        if (topicVideos.length < 3) {
          try {
            const fetched = await searchYouTubeEducationalVideos(interest.display_name, interest.topic_id);
            if (fetched && fetched.length > 0) {
              await cacheVideos(fetched);
            }
          } catch (err) {
            console.warn(`[feedController] Could not fetch YouTube videos for topic "${interest.display_name}":`, err.message);
          }
        }
      }
    }

    // 5. Fetch videos belonging ONLY to allowed topics
    let videos = await getFeedVideosForTopicIds(allowedTopicIds);

    // 6. Apply Focus Setting: Filter out short-form videos if hide_shorts is active
    if (hideShorts) {
      videos = videos.filter(v => !isShortVideo(v));
    }

    // 7. Organize content by topic sections, limiting each topic section to TOP 3 REAL YOUTUBE RESULTS
    const topicMap = new Map();
    userInterests.forEach(interest => {
      if (allowedTopicIds.includes(interest.topic_id)) {
        topicMap.set(interest.topic_id, {
          topic_id: interest.topic_id,
          display_name: interest.display_name,
          topic_name: interest.topic_name,
          videos: []
        });
      }
    });

    videos.forEach(video => {
      if (topicMap.has(video.topic_id)) {
        const targetSection = topicMap.get(video.topic_id);
        // Limit to top 3 videos per topic
        if (targetSection.videos.length < 3) {
          targetSection.videos.push(video);
        }
      }
    });

    const sections = Array.from(topicMap.values()).filter(section => section.videos.length > 0);

    return res.json({
      success: true,
      data: {
        hasInterests: true,
        userInterests,
        sections,
        totalVideos: sections.reduce((acc, sec) => acc + sec.videos.length, 0)
      }
    });
  } catch (error) {
    console.error('Get Personalized Feed Error:', error);
    return res.status(500).json({
      success: false,
      error: { message: 'Server error generating personalized feed.' }
    });
  }
};
