/**
 * 设置仓库 — key-value 存储（每日目标、主题等）
 */
import { getDb } from './database';
import { DEFAULT_DAILY_GOALS } from '../utils/constants';

export const settingsRepository = {
  /** 读取设置值 */
  async get(key, defaultValue = null) {
    const db = getDb();
    const row = await db.getFirstAsync(`SELECT value FROM settings WHERE key = ?`, [key]);
    return row?.value ?? defaultValue;
  },

  /** 写入设置值 */
  async set(key, value) {
    const db = getDb();
    await db.runAsync(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [key, typeof value === 'string' ? value : JSON.stringify(value)]
    );
  },

  /** 获取每日目标 */
  async getDailyGoals() {
    const raw = await this.get('daily_goals');
    if (raw) {
      try { return { ...DEFAULT_DAILY_GOALS, ...JSON.parse(raw) }; }
      catch { return { ...DEFAULT_DAILY_GOALS }; }
    }
    return { ...DEFAULT_DAILY_GOALS };
  },

  /** 保存每日目标 */
  async setDailyGoals(goals) {
    await this.set('daily_goals', JSON.stringify(goals));
  },

  /** 获取所有设置（导出用） */
  async getAllForExport() {
    const db = getDb();
    const rows = await db.getAllAsync(`SELECT * FROM settings`);
    const obj = {};
    rows.forEach(r => { obj[r.key] = r.value; });
    return obj;
  },
};
