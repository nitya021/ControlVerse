import { query } from '../config/db.js';

export const createUser = async (name, email, passwordHash) => {
  const sql = `INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)`;
  const result = await query(sql, [name, email, passwordHash]);
  return result.insertId;
};

export const findUserByEmail = async (email) => {
  const sql = `SELECT * FROM users WHERE email = ? LIMIT 1`;
  const rows = await query(sql, [email]);
  return rows.length > 0 ? rows[0] : null;
};

export const findUserById = async (id) => {
  const sql = `SELECT id, name, email, created_at FROM users WHERE id = ? LIMIT 1`;
  const rows = await query(sql, [id]);
  return rows.length > 0 ? rows[0] : null;
};
