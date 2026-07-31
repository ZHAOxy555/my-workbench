/**
 * 行测备考 App 全局常量
 * 五大学科、预设标签库、正确率颜色、每日目标
 */

// ========== 五大学科 ==========
export const SUBJECTS = [
  { key: 'verbal',         name: '言语理解', short: '言语', icon: 'book',          color: '#4FACFE' },
  { key: 'graphical',      name: '图形推理', short: '图推', icon: 'shapes',        color: '#A78BFA' },
  { key: 'logical',        name: '逻辑判断', short: '逻辑', icon: 'git-branch',    color: '#34D399' },
  { key: 'quantitative',   name: '数量关系', short: '数量', icon: 'calculator',    color: '#FBBF24' },
  { key: 'data_analysis',  name: '资料分析', short: '资料', icon: 'bar-chart',     color: '#F87171' },
];

export const SUBJECT_KEYS = SUBJECTS.map(s => s.key);

// 快捷获取学科信息
export const getSubjectByKey  = (key) => SUBJECTS.find(s => s.key === key);
export const getSubjectName   = (key) => getSubjectByKey(key)?.name  ?? key;
export const getSubjectShort  = (key) => getSubjectByKey(key)?.short ?? key;
export const getSubjectColor  = (key) => getSubjectByKey(key)?.color ?? '#4FACFE';
export const getSubjectIcon   = (key) => getSubjectByKey(key)?.icon  ?? 'circle';

// ========== 正确率颜色系统 ==========
export const ACCURACY_COLORS = {
  high:   '#4CAF50',  // ≥ 70%  绿
  medium: '#FFC107',  // 50%-70% 黄
  low:    '#F44336',  // < 50%  红
};

export const getAccuracyColor = (accuracy) => {
  if (accuracy >= 70) return ACCURACY_COLORS.high;
  if (accuracy >= 50) return ACCURACY_COLORS.medium;
  return ACCURACY_COLORS.low;
};

export const getAccuracyLevel = (accuracy) => {
  if (accuracy >= 70) return 'high';
  if (accuracy >= 50) return 'medium';
  return 'low';
};

// ========== 预设知识点标签库 ==========
export const PRESET_TAGS = {
  verbal:        ['中心理解', '细节判断', '语句排序', '逻辑填空', '片段阅读', '标题填入'],
  graphical:     ['数量类', '位置类', '样式类', '立体图形', '图形折叠', '截面图'],
  logical:       ['削弱题型', '加强题型', '翻译推理', '分析推理', '日常结论', '前提假设'],
  quantitative:  ['工程问题', '行程问题', '利润问题', '排列组合', '概率问题', '几何问题'],
  data_analysis: ['增长率', '比重', '平均数', '倍数', '综合分析', '简单计算'],
};

// ========== 默认每日目标（题量）==========
export const DEFAULT_DAILY_GOALS = {
  verbal:        20,
  graphical:     15,
  logical:       15,
  quantitative:  10,
  data_analysis: 10,
};

// 总目标
export const getTotalGoal = (goals = DEFAULT_DAILY_GOALS) =>
  Object.values(goals).reduce((sum, v) => sum + v, 0);

// ========== 番茄钟配置 ==========
export const POMODORO_CONFIG = {
  focusDuration: 25,  // 分钟
  breakDuration: 5,
};

// ========== 趋势颜色 ==========
export const TREND_UP   = '#4CAF50';
export const TREND_DOWN = '#F44336';
export const TREND_FLAT = '#A0A0A8';
