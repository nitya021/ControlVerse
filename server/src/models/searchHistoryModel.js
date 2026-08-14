import { query } from '../config/db.js';

export const logSearchQuery = async (userId, rawQuery) => {
  const sql = `INSERT INTO search_histories (user_id, raw_query) VALUES (?, ?)`;
  await query(sql, [userId, rawQuery]);
};

export const getUserSearchHistory = async (userId, limit = 20) => {
  const sql = `SELECT * FROM search_histories WHERE user_id = ? ORDER BY searched_at DESC LIMIT ?`;
  return await query(sql, [userId, limit]);
};
