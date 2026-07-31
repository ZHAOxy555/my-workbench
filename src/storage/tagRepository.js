/**
 * 知识点标签仓库 — 管理预设/自定义标签
 */
import { getDb } from './database';

export const tagRepository = {
  /** 获取指定学科的标签列表 */
  async getTagsBySubject(subject) {
    const db = getDb();
    return await db.getAllAsync(
      `SELECT * FROM knowledge_tags WHERE subject = ? ORDER BY name ASC`,
      [subject]
    );
  },

  /** 获取全部标签 */
  async getAllTags() {
    const db = getDb();
    return await db.getAllAsync(`SELECT * FROM knowledge_tags ORDER BY subject, name`);
  },

  /** 添加自定义标签 */
  async addTag(subject, name) {
    const db = getDb();
    const result = await db.runAsync(
      `INSERT OR IGNORE INTO knowledge_tags (subject, name) VALUES (?, ?)`,
      [subject, name]
    );
    return result.lastInsertRowId;
  },

  /** 删除标签 */
  async deleteTag(id) {
    const db = getDb();
    await db.runAsync(`DELETE FROM knowledge_tags WHERE id = ?`, [id]);
  },
};
