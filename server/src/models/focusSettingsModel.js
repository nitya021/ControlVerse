import { query } from '../config/db.js';

export const createDefaultFocusSettings = async (userId) => {
  const sql = `
    INSERT INTO user_focus_settings (
      user_id, hide_shorts, hide_recommended_videos, hide_home_feed,
      hide_comments, disable_autoplay, hide_endscreen, hide_trending, hide_related
    ) VALUES (?, TRUE, TRUE, FALSE, TRUE, TRUE, TRUE, TRUE, TRUE)
    ON DUPLICATE KEY UPDATE user_id=user_id
  `;
  await query(sql, [userId]);
};

export const getFocusSettingsByUserId = async (userId) => {
  const sql = `SELECT * FROM user_focus_settings WHERE user_id = ? LIMIT 1`;
  const rows = await query(sql, [userId]);
  if (rows.length === 0) {
    await createDefaultFocusSettings(userId);
    const updatedRows = await query(sql, [userId]);
    return updatedRows[0];
  }
  return rows[0];
};

export const updateFocusSettings = async (userId, settings) => {
  const {
    hide_shorts,
    hide_recommended_videos,
    hide_home_feed,
    hide_comments,
    disable_autoplay,
    hide_endscreen,
    hide_trending,
    hide_related
  } = settings;

  const sql = `
    UPDATE user_focus_settings SET
      hide_shorts = ?,
      hide_recommended_videos = ?,
      hide_home_feed = ?,
      hide_comments = ?,
      disable_autoplay = ?,
      hide_endscreen = ?,
      hide_trending = ?,
      hide_related = ?
    WHERE user_id = ?
  `;
  await query(sql, [
    hide_shorts,
    hide_recommended_videos,
    hide_home_feed,
    hide_comments,
    disable_autoplay,
    hide_endscreen,
    hide_trending,
    hide_related,
    userId
  ]);

  return getFocusSettingsByUserId(userId);
};
