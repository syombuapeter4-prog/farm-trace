import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import logger from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_PATH = process.env.DB_PATH || join(__dirname, '../../data/farm_trace.db');

let db;

export function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase first.');
  }
  return db;
}

export async function initializeDatabase() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        logger.error('Database connection error:', err);
        reject(err);
      } else {
        logger.info(`Connected to SQLite database at ${DB_PATH}`);
        createTables();
        resolve();
      }
    });
  });
}

function createTables() {
  db.serialize(() => {
    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        firstName TEXT NOT NULL,
        lastName TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) logger.error('Error creating users table:', err);
      else logger.info('Users table ready');
    });

    // Farms table
    db.run(`
      CREATE TABLE IF NOT EXISTS farms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        name TEXT NOT NULL,
        location TEXT,
        area REAL,
        description TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id)
      )
    `, (err) => {
      if (err) logger.error('Error creating farms table:', err);
      else logger.info('Farms table ready');
    });

    // Crops table
    db.run(`
      CREATE TABLE IF NOT EXISTS crops (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farmId INTEGER NOT NULL,
        name TEXT NOT NULL,
        type TEXT,
        plantingDate DATE,
        harvestDate DATE,
        quantity REAL,
        unit TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (farmId) REFERENCES farms(id)
      )
    `, (err) => {
      if (err) logger.error('Error creating crops table:', err);
      else logger.info('Crops table ready');
    });

    // Traceability records table
    db.run(`
      CREATE TABLE IF NOT EXISTS traceability_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cropId INTEGER NOT NULL,
        batchNumber TEXT UNIQUE NOT NULL,
        harvestDate DATE,
        location TEXT,
        quantity REAL,
        unit TEXT,
        notes TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (cropId) REFERENCES crops(id)
      )
    `, (err) => {
      if (err) logger.error('Error creating traceability_records table:', err);
      else logger.info('Traceability records table ready');
    });
  });
}

export function closeDatabase() {
  if (db) {
    db.close((err) => {
      if (err) {
        logger.error('Error closing database:', err);
      } else {
        logger.info('Database connection closed');
      }
    });
  }
}
