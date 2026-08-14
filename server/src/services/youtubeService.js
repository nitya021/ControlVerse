import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const YOUTUBE_SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';
const YOUTUBE_VIDEOS_URL = 'https://www.googleapis.com/youtube/v3/videos';

export const searchYouTubeEducationalVideos = async (queryStr, topicId) => {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey || apiKey === 'YOUR_YOUTUBE_DATA_API_V3_KEY') {
    console.warn('[YouTubeService] YOUTUBE_API_KEY is not configured in server/.env');
    throw new Error('YOUTUBE_API_KEY_MISSING');
  }

  try {
    // 1. Query YouTube Data API v3 Search Endpoint
    const response = await axios.get(YOUTUBE_SEARCH_URL, {
      params: {
        part: 'snippet',
        maxResults: 10,
        q: queryStr,
        type: 'video',
        videoEmbeddable: 'true',
        key: apiKey
      }
    });

    if (!response.data.items || response.data.items.length === 0) {
      return [];
    }

    const videoItems = response.data.items;
    const videoIds = videoItems.map(item => item.id?.videoId).filter(Boolean).join(',');

    // 2. Query YouTube Data API v3 Videos Endpoint for contentDetails duration
    let durationMap = {};
    if (videoIds) {
      try {
        const detailsRes = await axios.get(YOUTUBE_VIDEOS_URL, {
          params: {
            part: 'contentDetails',
            id: videoIds,
            key: apiKey
          }
        });
        if (detailsRes.data.items) {
          detailsRes.data.items.forEach(v => {
            durationMap[v.id] = v.contentDetails?.duration || '';
          });
        }
      } catch (detErr) {
        console.warn('[YouTubeService] Could not fetch video contentDetails duration:', detErr.message);
      }
    }

    // 3. Map official YouTube API response fields
    return videoItems.map(item => ({
      source: 'youtube',
      source_id: item.id.videoId,
      topic_id: topicId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail_url: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url || '',
      channel_title: item.snippet.channelTitle,
      duration: durationMap[item.id.videoId] || '',
      published_at: item.snippet.publishedAt
    }));
  } catch (error) {
    if (error.message === 'YOUTUBE_API_KEY_MISSING') {
      throw error;
    }
    if (error.response && error.response.status === 403) {
      console.error('[YouTubeService] YouTube API Quota Exceeded or Forbidden (403):', error.response.data);
      throw new Error('YOUTUBE_QUOTA_EXCEEDED');
    }
    console.error('[YouTubeService] YouTube API Request Failed:', error.message);
    throw new Error('YOUTUBE_API_ERROR');
  }
};


