import { query } from '../config/db.js';

export const addInterest = async (userId, topicId) => {
  const sql = `
    INSERT INTO learning_interests (user_id, topic_id)
    VALUES (?, ?)
    ON DUPLICATE KEY UPDATE added_at = CURRENT_TIMESTAMP
  `;
  await query(sql, [userId, topicId]);
};

export const getUserInterests = async (userId) => {
  const sql = `
    SELECT li.id as interest_id, li.added_at, t.id as topic_id, t.topic_name, t.display_name
    FROM learning_interests li
    JOIN topics t ON li.topic_id = t.id
    WHERE li.user_id = ?
    ORDER BY li.added_at DESC
  `;
  return await query(sql, [userId]);
};

export const removeInterest = async (userId, interestId) => {
  const sql = `DELETE FROM learning_interests WHERE id = ? AND user_id = ?`;
  await query(sql, [interestId, userId]);
};
