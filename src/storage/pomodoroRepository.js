/**
 * 番茄钟日志仓库
 */
import { getDb } from './database';
import { getTodayStr } from '../utils/helpers';

export const pomodoroRepository = {
  /** 添加一条番茄钟记录 */
  async addLog({ startedAt, durationMinutes, type = 'focus' }) {
    const db = getDb();
    const result = await db.runAsync(
      `INSERT INTO pomodoro_logs (started_at, duration_minutes, type) VALUES (?, ?, ?)`,
      [startedAt, durationMinutes, type]
    );
    return result.lastInsertRowId;
  },

  /** 今日专注统计 */
  async getTodayStats() {
    const db = getDb();
    const today = getTodayStr();
    // started_at 是毫秒时间戳，需转日期比较
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const startMs = todayStart.getTime();

    const row = await db.getFirstAsync(
      `SELECT
        COALESCE(SUM(duration_minutes), 0) as totalMinutes,
        COUNT(*) as count
       FROM pomodoro_logs
       WHERE type = 'focus' AND started_at >= ?`,
      [startMs]
    );
    return { totalMinutes: row?.totalMinutes ?? 0, count: row?.count ?? 0 };
  },

  /** 获取所有番茄钟记录（导出用） */
  async getAllForExport() {
    const db = getDb();
    return await db.getAllAsync(`SELECT * FROM pomodoro_logs ORDER BY started_at ASC`);
  },

  /** 删除全部番茄钟记录 */
  async deleteAll() {
    const db = getDb();
    await db.runAsync(`DELETE FROM pomodoro_logs`);
  },
};
