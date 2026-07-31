/**
 * 示例数据 — 首次启动时填充行测刷题记录
 * 覆盖五大学科，含近 30 天历史，方便测试图表和统计
 */
import { getDb } from '../storage/database';
import { SUBJECTS } from './constants';
import { getTodayStr, getLastNDays } from './helpers';

/** 生成随机正确率（有偏向性，模拟真实备考） */
function randomAccuracy(subject) {
  // 不同学科基础正确率不同
  const base = {
    verbal: 65, graphical: 58, logical: 62, quantitative: 50, data_analysis: 68,
  };
  const b = base[subject] || 60;
  return Math.max(30, Math.min(95, b + (Math.random() - 0.5) * 30));
}

/** 写入示例数据 */
export async function seedSampleData() {
  const db = getDb();

  // 检查是否已有数据
  const count = await studyRecordCount(db);
  if (count > 0) {
    console.log('已有学习记录，跳过示例数据');
    return false;
  }

  const today = getTodayStr();
  const dates = getLastNDays(30);
  const now = Date.now();

  // 每个学科每天 0-2 条记录
  let recordId = 0;
  for (const subjectObj of SUBJECTS) {
    const { key: subject } = subjectObj;
    const tags = PRESET_TAGS_FOR_SEED[subject] || [];

    for (const date of dates) {
      // 跳过部分天数（模拟非每日练习）
      if (Math.random() < 0.3) continue;

      // 每天 1-2 条记录
      const sessions = Math.random() < 0.7 ? 1 : 2;
      for (let s = 0; s < sessions; s++) {
        const questionCount = 10 + Math.floor(Math.random() * 20);
        const acc = randomAccuracy(subject);
        const correctCount = Math.round(questionCount * acc / 100);
        const duration = 10 + Math.floor(Math.random() * 25);
        const tag = Math.random() < 0.7
          ? tags[Math.floor(Math.random() * tags.length)]
          : null;

        await db.runAsync(
          `INSERT INTO study_records (subject, question_count, correct_count, duration_minutes, knowledge_tag, record_date, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [subject, questionCount, correctCount, duration, tag, date, now + (recordId++)]
        );
      }
    }
  }

  // 确保今天有数据（仪表盘展示用）
  await ensureTodayData(db, now);

  // 写入几条番茄钟记录
  for (let i = 0; i < 5; i++) {
    const startedAt = now - (i + 1) * 30 * 60 * 1000; // 每隔30分钟一条
    await db.runAsync(
      `INSERT INTO pomodoro_logs (started_at, duration_minutes, type) VALUES (?, ?, ?)`,
      [startedAt, 25, 'focus']
    );
  }

  console.log('示例数据写入完成');
  return true;
}

/** 确保今天每个学科至少有 1 条记录 */
async function ensureTodayData(db, now) {
  for (const subjectObj of SUBJECTS) {
    const { key: subject } = subjectObj;
    const existing = await db.getFirstAsync(
      `SELECT COUNT(*) as count FROM study_records WHERE subject = ? AND record_date = ?`,
      [subject, getTodayStr()]
    );
    if ((existing?.count ?? 0) === 0) {
      const questionCount = 15 + Math.floor(Math.random() * 10);
      const acc = randomAccuracy(subject);
      const correctCount = Math.round(questionCount * acc / 100);
      const tags = PRESET_TAGS_FOR_SEED[subject] || [];
      const tag = tags[Math.floor(Math.random() * tags.length)];
      await db.runAsync(
        `INSERT INTO study_records (subject, question_count, correct_count, duration_minutes, knowledge_tag, record_date, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [subject, questionCount, correctCount, 15 + Math.floor(Math.random() * 15), tag, getTodayStr(), now++]
      );
    }
  }
}

/** 查询学习记录总数 */
async function studyRecordCount(db) {
  const row = await db.getFirstAsync(`SELECT COUNT(*) as count FROM study_records`);
  return row?.count ?? 0;
}

/** 各学科预设标签（用于种子数据） */
const PRESET_TAGS_FOR_SEED = {
  verbal:        ['中心理解', '细节判断', '语句排序', '逻辑填空', '片段阅读'],
  graphical:     ['数量类', '位置类', '样式类', '立体图形', '图形折叠'],
  logical:       ['削弱题型', '加强题型', '翻译推理', '分析推理', '日常结论'],
  quantitative:  ['工程问题', '行程问题', '利润问题', '排列组合', '概率问题'],
  data_analysis: ['增长率', '比重', '平均数', '倍数', '综合分析'],
};

