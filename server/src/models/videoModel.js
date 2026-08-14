import { query } from '../config/db.js';

export const cacheVideos = async (videos) => {
  if (!videos || videos.length === 0) return;
  
  const sql = `
    INSERT INTO videos_cache (
      source, source_id, topic_id, title, description, thumbnail_url, channel_title, duration, published_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      title = VALUES(title),
      description = VALUES(description),
      thumbnail_url = VALUES(thumbnail_url),
      channel_title = VALUES(channel_title),
      cached_at = CURRENT_TIMESTAMP
  `;

  for (const v of videos) {
    await query(sql, [
      v.source || 'youtube',
      v.source_id,
      v.topic_id,
      v.title,
      v.description || '',
      v.thumbnail_url || '',
      v.channel_title || '',
      v.duration || '',
      v.published_at || null
    ]);
  }
};

export const getCachedVideosByTopic = async (topicId) => {
  const sql = `
    SELECT vc.*, t.display_name as topic_display_name
    FROM videos_cache vc
    JOIN topics t ON vc.topic_id = t.id
    WHERE vc.topic_id = ?
    ORDER BY vc.cached_at DESC
  `;
  return await query(sql, [topicId]);
};

export const getFeedVideosForTopicIds = async (topicIds) => {
  if (!topicIds || topicIds.length === 0) return [];
  
  const placeholders = topicIds.map(() => '?').join(',');
  const sql = `
    SELECT vc.*, t.display_name as topic_display_name, t.topic_name
    FROM videos_cache vc
    JOIN topics t ON vc.topic_id = t.id
    WHERE vc.topic_id IN (${placeholders})
    ORDER BY vc.cached_at DESC
  `;
  return await query(sql, topicIds);
};
