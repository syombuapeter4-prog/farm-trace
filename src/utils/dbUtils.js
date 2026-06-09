import { getDatabase } from '../config/database.js';
import logger from '../config/logger.js';

export function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    db.run(sql, params, function(err) {
      if (err) {
        logger.error('Database error:', err);
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
}

export function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    db.get(sql, params, (err, row) => {
      if (err) {
        logger.error('Database error:', err);
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
}

export function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    db.all(sql, params, (err, rows) => {
      if (err) {
        logger.error('Database error:', err);
        reject(err);
      } else {
        resolve(rows || []);
      }
    });
  });
}

export async function getById(table, id) {
  return get(`SELECT * FROM ${table} WHERE id = ?`, [id]);
}

export async function getAll(table, limit = null, offset = 0) {
  if (limit) {
    return all(`SELECT * FROM ${table} LIMIT ? OFFSET ?`, [limit, offset]);
  }
  return all(`SELECT * FROM ${table}`);
}

export async function deleteById(table, id) {
  return run(`DELETE FROM ${table} WHERE id = ?`, [id]);
}
