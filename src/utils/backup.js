/**
 * 数据备份与恢复 — JSON 格式导入/导出
 */
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { getDb } from '../storage/database';
import { studyRepository } from '../storage/studyRepository';
import { pomodoroRepository } from '../storage/pomodoroRepository';
import { settingsRepository } from '../storage/settingsRepository';
import { tagRepository } from '../storage/tagRepository';
import { getTodayStr } from './helpers';

const BACKUP_VERSION = '2.0.0';

/** 导出全部数据为 JSON 并分享 */
export async function exportData() {
  const studyRecords  = await studyRepository.getAllRecordsForExport();
  const pomodoroLogs  = await pomodoroRepository.getAllForExport();
  const settings      = await settingsRepository.getAllForExport();
  const tags          = await tagRepository.getAllTags();

  const backup = {
    version: BACKUP_VERSION,
    exportDate: new Date().toISOString(),
    studyRecords,
    pomodoroLogs,
    settings,
    knowledgeTags: tags,
  };

  const json = JSON.stringify(backup, null, 2);
  const fileName = `workbench_backup_${getTodayStr()}.json`;
  const filePath = `${FileSystem.cacheDirectory}${fileName}`;

  await FileSystem.writeAsStringAsync(filePath, json, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(filePath, {
      mimeType: 'application/json',
      dialogTitle: '导出备考数据',
    });
  }

  return { success: true, count: studyRecords.length, filePath };
}

/** 从 JSON 文件导入数据 */
export async function importData() {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.length) {
    return { success: false, reason: 'cancelled' };
  }

  const file = result.assets[0];
  const content = await FileSystem.readAsStringAsync(file.uri, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  return await importFromJsonString(content);
}

/** 从 JSON 字符串导入 */
export async function importFromJsonString(jsonStr) {
  let backup;
  try {
    backup = JSON.parse(jsonStr);
  } catch {
    return { success: false, reason: 'invalid_json' };
  }

  if (!backup.version) {
    return { success: false, reason: 'invalid_format' };
  }

  const db = getDb();
  let imported = { studyRecords: 0, pomodoroLogs: 0, tags: 0 };

  // 导入学习记录
  if (Array.isArray(backup.studyRecords)) {
    for (const r of backup.studyRecords) {
      await db.runAsync(
        `INSERT INTO study_records (subject, question_count, correct_count, duration_minutes, knowledge_tag, record_date, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [r.subject, r.question_count, r.correct_count, r.duration_minutes, r.knowledge_tag, r.record_date, r.created_at || Date.now()]
      );
      imported.studyRecords++;
    }
  }

  // 导入番茄钟
  if (Array.isArray(backup.pomodoroLogs)) {
    for (const p of backup.pomodoroLogs) {
      await db.runAsync(
        `INSERT INTO pomodoro_logs (started_at, duration_minutes, type) VALUES (?, ?, ?)`,
        [p.started_at, p.duration_minutes, p.type || 'focus']
      );
      imported.pomodoroLogs++;
    }
  }

  // 导入知识点标签
  if (Array.isArray(backup.knowledgeTags)) {
    for (const t of backup.knowledgeTags) {
      await db.runAsync(
        `INSERT OR IGNORE INTO knowledge_tags (subject, name) VALUES (?, ?)`,
        [t.subject, t.name]
      );
      imported.tags++;
    }
  }

  // 导入设置
  if (backup.settings && typeof backup.settings === 'object') {
    for (const [key, value] of Object.entries(backup.settings)) {
      await settingsRepository.set(key, value);
    }
  }

  return { success: true, imported };
}

/** 清空所有数据 */
export async function clearAllData() {
  const db = getDb();
  await db.execAsync(`
    DELETE FROM study_records;
    DELETE FROM pomodoro_logs;
  `);
  return { success: true };
}
