/**
 * 学习记录数据仓库 — 行测核心数据操作
 * 提供增删查、统计、趋势、薄弱点分析等
 */
import { getDb } from './database';
import { SUBJECT_KEYS } from '../utils/constants';
import { getTodayStr, getYesterdayStr, getLastNDays } from '../utils/helpers';

export const studyRepository = {
  // ============ 增删 ============

  /** 添加一条学习记录 */
  async addRecord({ subject, questionCount, correctCount, durationMinutes, knowledgeTag, recordDate }) {
    const db = getDb();
    const now = Date.now();
    const date = recordDate || getTodayStr();
    // 合法性校验：正确数 ≤ 做题数
    const safeCorrect = Math.min(correctCount, questionCount);
    const result = await db.runAsync(
      `INSERT INTO study_records (subject, question_count, correct_count, duration_minutes, knowledge_tag, record_date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [subject, questionCount, safeCorrect, durationMinutes, knowledgeTag || null, date, now]
    );
    return result.lastInsertRowId;
  },

  /** 删除记录 */
  async deleteRecord(id) {
    const db = getDb();
    await db.runAsync(`DELETE FROM study_records WHERE id = ?`, [id]);
  },

  // ============ 查询 ============

  /** 获取所有记录（分页，按创建时间倒序） */
  async getAllRecords(limit = 100, offset = 0) {
    const db = getDb();
    return await db.getAllAsync(
      `SELECT * FROM study_records ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [limit, offset]
    );
  },

  /** 获取所有记录（导出用） */
  async getAllRecordsForExport() {
    const db = getDb();
    return await db.getAllAsync(`SELECT * FROM study_records ORDER BY created_at ASC`);
  },

  /** 获取记录总数 */
  async getRecordCount() {
    const db = getDb();
    const row = await db.getFirstAsync(`SELECT COUNT(*) as count FROM study_records`);
    return row?.count ?? 0;
  },

  // ============ 今日统计 ============

  /** 今日总统计（所有学科合计） */
  async getTodayTotalStats() {
    const db = getDb();
    const today = getTodayStr();
    const row = await db.getFirstAsync(
      `SELECT
        COALESCE(SUM(question_count), 0)   as totalQuestions,
        COALESCE(SUM(correct_count), 0)    as totalCorrect,
        COALESCE(SUM(duration_minutes), 0) as totalDuration
       FROM study_records WHERE record_date = ?`,
      [today]
    );
    return row || { totalQuestions: 0, totalCorrect: 0, totalDuration: 0 };
  },

  /** 指定学科今日统计 */
  async getTodayStatsBySubject(subject) {
    const db = getDb();
    const today = getTodayStr();
    const row = await db.getFirstAsync(
      `SELECT
        COALESCE(SUM(question_count), 0)   as totalQuestions,
        COALESCE(SUM(correct_count), 0)    as totalCorrect,
        COALESCE(SUM(duration_minutes), 0) as totalDuration
       FROM study_records WHERE subject = ? AND record_date = ?`,
      [subject, today]
    );
    return row || { totalQuestions: 0, totalCorrect: 0, totalDuration: 0 };
  },

  /** 指定学科昨日统计（用于趋势对比） */
  async getYesterdayStatsBySubject(subject) {
    const db = getDb();
    const yesterday = getYesterdayStr();
    const row = await db.getFirstAsync(
      `SELECT
        COALESCE(SUM(question_count), 0)   as totalQuestions,
        COALESCE(SUM(correct_count), 0)    as totalCorrect,
        COALESCE(SUM(duration_minutes), 0) as totalDuration
       FROM study_records WHERE subject = ? AND record_date = ?`,
      [subject, yesterday]
    );
    return row || { totalQuestions: 0, totalCorrect: 0, totalDuration: 0 };
  },

  // ============ 累计统计 ============

  /** 指定学科累计统计 */
  async getCumulativeStatsBySubject(subject) {
    const db = getDb();
    const row = await db.getFirstAsync(
      `SELECT
        COALESCE(SUM(question_count), 0)   as totalQuestions,
        COALESCE(SUM(correct_count), 0)    as totalCorrect,
        COALESCE(SUM(duration_minutes), 0) as totalDuration,
        COUNT(*)                           as recordCount
       FROM study_records WHERE subject = ?`,
      [subject]
    );
    return row || { totalQuestions: 0, totalCorrect: 0, totalDuration: 0, recordCount: 0 };
  },

  /** 所有学科累计统计（雷达图用） */
  async getAllSubjectsStats() {
    const db = getDb();
    const rows = await db.getAllAsync(
      `SELECT
        subject,
        COALESCE(SUM(question_count), 0)   as totalQuestions,
        COALESCE(SUM(correct_count), 0)    as totalCorrect,
        COALESCE(SUM(duration_minutes), 0) as totalDuration
       FROM study_records GROUP BY subject`
    );
    // 保证五个学科都有值
    const result = {};
    SUBJECT_KEYS.forEach(key => {
      result[key] = { totalQuestions: 0, totalCorrect: 0, totalDuration: 0 };
    });
    rows.forEach(row => {
      if (result[row.subject]) {
        result[row.subject] = row;
      }
    });
    return result;
  },

  /** 指定学科最大连续正确记录数（连续正确率≥80%） */
  async getMaxConsecutiveCorrect(subject) {
    const db = getDb();
    const rows = await db.getAllAsync(
      `SELECT
        correct_count, question_count,
        CASE WHEN question_count > 0 AND CAST(correct_count AS FLOAT) / question_count >= 0.8
             THEN 1 ELSE 0 END as is_good
       FROM study_records
       WHERE subject = ?
       ORDER BY created_at ASC`,
      [subject]
    );
    let maxStreak = 0, current = 0;
    rows.forEach(r => {
      if (r.is_good) {
        current++;
        if (current > maxStreak) maxStreak = current;
      } else {
        current = 0;
      }
    });
    return maxStreak;
  },

  // ============ 趋势数据 ============

  /** 获取近 N 天每日趋势（正确率 + 做题量） */
  async getTrendData(days = 30) {
    const db = getDb();
    const dates = getLastNDays(days);
    const startDate = dates[0];
    const rows = await db.getAllAsync(
      `SELECT
        record_date,
        SUM(question_count) as totalQuestions,
        SUM(correct_count)  as totalCorrect
       FROM study_records
       WHERE record_date >= ?
       GROUP BY record_date
       ORDER BY record_date ASC`,
      [startDate]
    );
    const map = {};
    rows.forEach(r => { map[r.record_date] = r; });
    return dates.map(date => {
      const d = map[date];
      const q = d?.totalQuestions || 0;
      const c = d?.totalCorrect || 0;
      return {
        date,
        totalQuestions: q,
        totalCorrect: c,
        accuracy: q > 0 ? Math.round((c / q) * 100) : 0,
      };
    });
  },

  // ============ 薄弱点分析 ============

  /** 指定学科薄弱知识点（正确率 < threshold） */
  async getWeakPointsBySubject(subject, threshold = 55) {
    const db = getDb();
    return await db.getAllAsync(
      `SELECT
        knowledge_tag as tag,
        SUM(question_count) as totalQuestions,
        SUM(correct_count)  as totalCorrect,
        ROUND(CAST(SUM(correct_count) AS FLOAT) / SUM(question_count) * 100, 1) as accuracy
       FROM study_records
       WHERE subject = ? AND knowledge_tag IS NOT NULL AND knowledge_tag != ''
       GROUP BY knowledge_tag
       HAVING accuracy < ?
       ORDER BY accuracy ASC`,
      [subject, threshold]
    );
  },

  /** 指定学科全部知识点统计 */
  async getTagStatsBySubject(subject) {
    const db = getDb();
    return await db.getAllAsync(
      `SELECT
        knowledge_tag as tag,
        SUM(question_count) as totalQuestions,
        SUM(correct_count)  as totalCorrect,
        ROUND(CAST(SUM(correct_count) AS FLOAT) / SUM(question_count) * 100, 1) as accuracy
       FROM study_records
       WHERE subject = ? AND knowledge_tag IS NOT NULL AND knowledge_tag != ''
       GROUP BY knowledge_tag
       ORDER BY totalQuestions DESC`,
      [subject]
    );
  },
};
