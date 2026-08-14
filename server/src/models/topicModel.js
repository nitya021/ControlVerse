import { query } from '../config/db.js';

export const findOrCreateTopic = async (rawQuery) => {
  const displayName = rawQuery.trim();
  const topicName = displayName.toLowerCase();

  const findSql = `SELECT * FROM topics WHERE topic_name = ? LIMIT 1`;
  const rows = await query(findSql, [topicName]);
  if (rows.length > 0) {
    return rows[0];
  }

  const insertSql = `INSERT INTO topics (topic_name, display_name) VALUES (?, ?)`;
  const result = await query(insertSql, [topicName, displayName]);
  return {
    id: result.insertId,
    topic_name: topicName,
    display_name: displayName
  };
};

export const getTopicById = async (id) => {
  const sql = `SELECT * FROM topics WHERE id = ? LIMIT 1`;
  const rows = await query(sql, [id]);
  return rows.length > 0 ? rows[0] : null;
};
