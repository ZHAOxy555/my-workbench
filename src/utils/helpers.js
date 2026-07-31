/**
 * 通用工具函数
 * 日期处理、正确率计算、趋势对比、问候语等
 */

// ============ 日期工具 ============

/** 获取今日日期字符串 YYYY-MM-DD */
export function getTodayStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 获取昨日日期字符串 */
export function getYesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getTodayStr(d);
}

/** 获取最近 N 天日期数组（升序，最早在前） */
export function getLastNDays(n) {
  const dates = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(getTodayStr(d));
  }
  return dates;
}

/** 格式化日期：2026年7月31日 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${parseInt(m)}月${parseInt(d)}日`;
}

/** 格式化短日期：7/31 */
export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const [, m, d] = dateStr.split('-');
  return `${parseInt(m)}/${parseInt(d)}`;
}

/** 获取中文星期 */
export function getWeekday(date = new Date()) {
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  return `星期${weekdays[date.getDay()]}`;
}

/** 获取完整日期显示：2026年7月31日 星期四 */
export function getFullDateString(date = new Date()) {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${getWeekday(date)}`;
}

// ============ 问候语 ============

/** 根据当前时间生成问候语 */
export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 6)   return '夜深了，注意休息';
  if (hour < 9)   return '早上好，元气满满';
  if (hour < 12)  return '上午好，继续刷题！';
  if (hour < 14)  return '中午好，适当休息';
  if (hour < 18)  return '下午好，继续刷题！';
  if (hour < 22)  return '晚上好，冲刺一下';
  return '夜深了，劳逸结合';
}

// ============ 正确率计算 ============

/** 计算正确率百分比（四舍五入） */
export function calculateAccuracy(correct, total) {
  if (!total || total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

/** 计算正确率（保留一位小数） */
export function calculateAccuracyPrecise(correct, total) {
  if (!total || total <= 0) return 0;
  return Math.round((correct / total) * 1000) / 10;
}

// ============ 时长格式化 ============

/** 分钟 → "1h 30m" / "45m" / "0m" */
export function formatDuration(minutes) {
  if (!minutes || minutes <= 0) return '0m';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

/** 分钟 → "1小时30分钟" / "45分钟" */
export function formatDurationCN(minutes) {
  if (!minutes || minutes <= 0) return '0分钟';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0 && m > 0) return `${h}小时${m}分钟`;
  if (h > 0) return `${h}小时`;
  return `${m}分钟`;
}

// ============ 趋势对比 ============

/**
 * 计算趋势变化
 * @returns { direction: 'up'|'down'|'flat', diff: number, percent: number }
 */
export function calculateTrend(current, previous) {
  if (previous === 0 && current === 0) return { direction: 'flat', diff: 0, percent: 0 };
  if (previous === 0) return { direction: 'up', diff: current, percent: 100 };
  const diff = current - previous;
  const percent = Math.round((diff / previous) * 100);
  return {
    direction: diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat',
    diff: Math.abs(diff),
    percent: Math.abs(percent),
  };
}

/** 趋势箭头 */
export function getTrendArrow(direction) {
  return direction === 'up' ? '↑' : direction === 'down' ? '↓' : '→';
}

// ============ 进度条 ============

/** 计算进度百分比（0-100） */
export function calculateProgress(current, target) {
  if (!target || target <= 0) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}

// ============ 其他 ============

/** 数字补零 */
export function padZero(n) {
  return String(n).padStart(2, '0');
}

/** 深拷贝 */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/** 防抖 */
export function debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/** 生成唯一 ID */
export function generateId() {
  return Date.now() + Math.floor(Math.random() * 10000);
}
