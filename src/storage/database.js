/**
 * SQLite 数据库初始化与管理
 * 表结构：study_records / pomodoro_logs / settings / knowledge_tags
 */
import * as SQLite from 'expo-sqlite';
import { PRESET_TAGS, DEFAULT_DAILY_GOALS } from '../utils/constants';

const DB_NAME = 'workbench.db';

let _db = null;

/** 获取数据库实例（单例） */
export async function getDatabase() {
  if (_db) return _db;
  _db = await SQLite.openDatabaseAsync(DB_NAME);
  await initTables(_db);
  return _db;
}

/** 同步获取（需确保已初始化） */
export function getDb() {
  if (!_db) throw new Error('数据库尚未初始化，请先调用 getDatabase()');
  return _db;
}

/** 创建所有表 */
async function initTables(db) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    -- 学习记录表
    CREATE TABLE IF NOT EXISTS study_records (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      subject          TEXT    NOT NULL,
      question_count   INTEGER NOT NULL,
      correct_count    INTEGER NOT NULL,
      duration_minutes INTEGER NOT NULL,
      knowledge_tag    TEXT,
      record_date      TEXT    NOT NULL,
      created_at       INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_study_subject ON study_records(subject);
    CREATE INDEX IF NOT EXISTS idx_study_date    ON study_records(record_date);

    -- 番茄钟日志
    CREATE TABLE IF NOT EXISTS pomodoro_logs (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at       INTEGER NOT NULL,
      duration_minutes INTEGER NOT NULL,
      type             TEXT    NOT NULL DEFAULT 'focus'
    );

    -- 设置表（key-value）
    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT
    );

    -- 知识点标签表
    CREATE TABLE IF NOT EXISTS knowledge_tags (
      id      INTEGER PRIMARY KEY AUTOINCREMENT,
      subject TEXT NOT NULL,
      name    TEXT NOT NULL,
      UNIQUE(subject, name)
    );
  `);

  // 初始化预设标签
  await seedPresetTags(db);
  // 初始化默认每日目标
  await initDefaultGoals(db);
}

/** 写入预设知识点标签 */
async function seedPresetTags(db) {
  for (const [subject, tags] of Object.entries(PRESET_TAGS)) {
    for (const tag of tags) {
      await db.runAsync(
        `INSERT OR IGNORE INTO knowledge_tags (subject, name) VALUES (?, ?)`,
        [subject, tag]
      );
    }
  }
}

/** 写入默认每日目标到 settings */
async function initDefaultGoals(db) {
  const existing = await db.getFirstAsync(`SELECT value FROM settings WHERE key = 'daily_goals'`);
  if (!existing) {
    await db.runAsync(
      `INSERT INTO settings (key, value) VALUES ('daily_goals', ?)`,
      [JSON.stringify(DEFAULT_DAILY_GOALS)]
    );
  }
}

/** 重置数据库（危险操作，仅供开发/清空数据使用） */
export async function resetDatabase() {
  const db = await getDatabase();
  await db.execAsync(`
    DELETE FROM study_records;
    DELETE FROM pomodoro_logs;
  `);
  console.log('数据库已重置');
}
