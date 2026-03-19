// Data store using localStorage

export interface ProjectRecord {
  project_id: string;
  project_name: string;
  content: string;
  progress: number;
  progress_delta: number;
  output: string;
}

export interface DailyRecord {
  id: string;
  date: string;
  timestamp: number;
  projects: ProjectRecord[];
  communication: {
    coordination_work: string;
    waste_time: string;
  };
  learning: {
    learning_id: string;
    learning_name: string;
    content: string;
  } | null;
  tomorrow_goal: string;
  work_feeling: 'fulfilled' | 'okay' | 'average' | 'poor';
  completed_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'paused';
  start_date: string;
  planned_end_date: string;
  actual_end_date: string | null;
  current_progress: number;
  created_at: string;
}

export interface LearningTask {
  id: string;
  content: string;
  status: 'pending' | 'completed';
  created_at: string;
}

export interface LearningPlan {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'paused';
  start_date: string;
  target_goal: string;
  current_progress: number;
  created_at: string;
  tasks: LearningTask[];
}

export interface QuickNote {
  id: string;
  content: string;
  created_at: string;
  tags: string[];
}

export interface AppSettings {
  reminder: {
    enabled: boolean;
    time: string;
    workdays_only: boolean;
  };
}

export const KEYS = {
  RECORDS: 'hw_daily_records',
  PROJECTS: 'hw_projects',
  LEARNING: 'hw_learning_plans',
  NOTES: 'hw_quick_notes',
  SETTINGS: 'hw_settings',
  CLEARED: 'hw_cleared',
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, data: unknown) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Daily Records
export function getDailyRecords(): DailyRecord[] {
  return load<DailyRecord[]>(KEYS.RECORDS, []);
}

export function saveDailyRecord(record: DailyRecord) {
  const records = getDailyRecords();
  const idx = records.findIndex((r) => r.date === record.date);
  if (idx >= 0) records[idx] = record;
  else records.push(record);
  save(KEYS.RECORDS, records);
}

export function getTodayRecord(): DailyRecord | undefined {
  const today = new Date().toISOString().split('T')[0];
  return getDailyRecords().find((r) => r.date === today);
}

// Projects
export function getProjects(): Project[] {
  return load<Project[]>(KEYS.PROJECTS, []);
}

export function saveProjects(projects: Project[]) {
  save(KEYS.PROJECTS, projects);
}

export function addProject(project: Project) {
  const projects = getProjects();
  projects.push(project);
  save(KEYS.PROJECTS, projects);
}

export function updateProject(project: Project) {
  const projects = getProjects();
  const idx = projects.findIndex((p) => p.id === project.id);
  if (idx >= 0) projects[idx] = project;
  save(KEYS.PROJECTS, projects);
}

export function deleteProject(id: string) {
  const projects = getProjects().filter((p) => p.id !== id);
  save(KEYS.PROJECTS, projects);
}

// Learning Plans
export function getLearningPlans(): LearningPlan[] {
  return load<LearningPlan[]>(KEYS.LEARNING, []);
}

export function saveLearningPlans(plans: LearningPlan[]) {
  save(KEYS.LEARNING, plans);
}

export function addLearningPlan(plan: LearningPlan) {
  const plans = getLearningPlans();
  plans.push(plan);
  save(KEYS.LEARNING, plans);
}

export function updateLearningPlan(plan: LearningPlan) {
  const plans = getLearningPlans();
  const idx = plans.findIndex((p) => p.id === plan.id);
  if (idx >= 0) plans[idx] = plan;
  save(KEYS.LEARNING, plans);
}

export function deleteLearningPlan(id: string) {
  const plans = getLearningPlans().filter((p) => p.id !== id);
  save(KEYS.LEARNING, plans);
}

// Learning Tasks
export function addLearningTask(planId: string, task: LearningTask) {
  const plans = getLearningPlans();
  const idx = plans.findIndex((p) => p.id === planId);
  if (idx >= 0) {
    if (!plans[idx].tasks) {
      plans[idx].tasks = [];
    }
    plans[idx].tasks.push(task);
    save(KEYS.LEARNING, plans);
  }
}

export function updateLearningTask(planId: string, task: LearningTask) {
  const plans = getLearningPlans();
  const idx = plans.findIndex((p) => p.id === planId);
  if (idx >= 0 && plans[idx].tasks) {
    const taskIdx = plans[idx].tasks.findIndex((t) => t.id === task.id);
    if (taskIdx >= 0) {
      plans[idx].tasks[taskIdx] = task;
      save(KEYS.LEARNING, plans);
    }
  }
}

export function deleteLearningTask(planId: string, taskId: string) {
  const plans = getLearningPlans();
  const idx = plans.findIndex((p) => p.id === planId);
  if (idx >= 0 && plans[idx].tasks) {
    plans[idx].tasks = plans[idx].tasks.filter((t) => t.id !== taskId);
    save(KEYS.LEARNING, plans);
  }
}

// Quick Notes
export function getQuickNotes(): QuickNote[] {
  return load<QuickNote[]>(KEYS.NOTES, []);
}

export function saveQuickNote(note: QuickNote) {
  const notes = getQuickNotes();
  notes.unshift(note);
  save(KEYS.NOTES, notes);
}

export function deleteQuickNote(id: string) {
  const notes = getQuickNotes().filter((n) => n.id !== id);
  save(KEYS.NOTES, notes);
}

// Settings
export function getSettings(): AppSettings {
  return load<AppSettings>(KEYS.SETTINGS, {
    reminder: { enabled: true, time: '18:00', workdays_only: true },
  });
}

export function saveSettings(settings: AppSettings) {
  save(KEYS.SETTINGS, settings);
}

// Helpers
export function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function getWeekRecordCount(): number {
  const now = new Date();
  const day = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((day === 0 ? 7 : day) - 1));
  monday.setHours(0, 0, 0, 0);
  const records = getDailyRecords();
  return records.filter(
    (r) => new Date(r.date) >= monday && new Date(r.date) <= now
  ).length;
}

export function getWorkdaysThisWeek(): number {
  const now = new Date();
  const day = now.getDay();
  const daysSinceMonday = day === 0 ? 6 : day - 1;
  return Math.min(daysSinceMonday + 1, 5);
}

// Mood mapping
export const FEELING_MAP: Record<
  string,
  { label: string; color: string; emoji: string; value: number }
> = {
  fulfilled: { label: '充实', color: '#52796f', emoji: '😊', value: 4 },
  okay: { label: '还好', color: '#5b7fa6', emoji: '🙂', value: 3 },
  average: { label: '一般', color: '#8a95a5', emoji: '😐', value: 2 },
  poor: { label: '欠佳', color: '#a08098', emoji: '😔', value: 1 },
};

// Default demo data
const defaultProjects: Project[] = [
  {
    id: 'proj_001',
    name: '用户管理系统',
    description: '企业级用户管理后台',
    status: 'active',
    start_date: '2026-02-01',
    planned_end_date: '2026-04-15',
    actual_end_date: null,
    current_progress: 65,
    created_at: '2026-02-01T00:00:00',
  },
  {
    id: 'proj_002',
    name: '移动端重构',
    description: 'App 前端技术栈升级',
    status: 'active',
    start_date: '2026-02-15',
    planned_end_date: '2026-05-01',
    actual_end_date: null,
    current_progress: 30,
    created_at: '2026-02-15T00:00:00',
  },
  {
    id: 'proj_003',
    name: 'API 网关优化',
    description: '微服务网关性能优化',
    status: 'completed',
    start_date: '2026-01-10',
    planned_end_date: '2026-02-28',
    actual_end_date: '2026-02-25',
    current_progress: 100,
    created_at: '2026-01-10T00:00:00',
  },
];

const defaultLearning: LearningPlan[] = [
  {
    id: 'learn_001',
    name: 'Rust 系统编程',
    description: '学习 Rust 语言和系统编程',
    status: 'active',
    start_date: '2026-01-15',
    target_goal: '完成 Rust Book 并实现一个小项目',
    current_progress: 40,
    created_at: '2026-01-15T00:00:00',
    tasks: [],
  },
  {
    id: 'learn_002',
    name: '系统设计',
    description: '学习大规模系统设计',
    status: 'active',
    start_date: '2026-02-01',
    target_goal: '完成 8 个经典案例分析',
    current_progress: 25,
    created_at: '2026-02-01T00:00:00',
    tasks: [],
  },
];

const defaultNotes: QuickNote[] = [
  {
    id: 'note_001',
    content:
      '今天的代码评审中发现了一个很好的设计模式，回头可以应用到自己的项目中。策略模式在处理不同支付方式时非常优雅。',
    created_at: '2026-03-15T14:30:00',
    tags: ['技术', '学习'],
  },
  {
    id: 'note_002',
    content:
      '跟产品经理沟通后，发现需求文档中有几个模糊的地方需要澄清，下周一的会议上提出来。',
    created_at: '2026-03-14T10:15:00',
    tags: ['沟通', '工作'],
  },
  {
    id: 'note_003',
    content: '新来的同事对代码规范不太熟悉，可以考虑写一份内部文档分享。',
    created_at: '2026-03-13T16:45:00',
    tags: ['团队'],
  },
];

// Generate mock daily records for the past month
function generateMockRecords(): DailyRecord[] {
  const records: DailyRecord[] = [];
  const feelings: Array<'fulfilled' | 'okay' | 'average' | 'poor'> = [
    'fulfilled',
    'okay',
    'average',
    'poor',
  ];
  const feelingWeights = [0.25, 0.45, 0.2, 0.1];

  for (let i = 30; i >= 1; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    const rand = Math.random();
    let feeling: (typeof feelings)[number] = 'okay';
    let cumulative = 0;
    for (let j = 0; j < feelings.length; j++) {
      cumulative += feelingWeights[j];
      if (rand <= cumulative) {
        feeling = feelings[j];
        break;
      }
    }

    const dateStr = date.toISOString().split('T')[0];
    records.push({
      id: `daily_${dateStr}`,
      date: dateStr,
      timestamp: date.getTime(),
      projects: [
        {
          project_id: 'proj_001',
          project_name: '用户管理系统',
          content: '日常开发工作',
          progress: Math.min(65, 30 + Math.floor((30 - i) * 1.2)),
          progress_delta: Math.floor(Math.random() * 5) + 1,
          output: '完成模块开发',
        },
      ],
      communication: {
        coordination_work: '日常沟通协调',
        waste_time: ['无', '0-30分钟', '30-60分钟'][
          Math.floor(Math.random() * 3)
        ],
      },
      learning:
        Math.random() > 0.4
          ? {
              learning_id: 'learn_001',
              learning_name: 'Rust 系统编程',
              content: '学习章节内容',
            }
          : null,
      tomorrow_goal: '继续推进项目开发',
      work_feeling: feeling,
      completed_at: `${dateStr}T18:30:00`,
    });
  }
  return records;
}

// Initialize mock data if empty
// Will NOT run if the user has deliberately cleared data (hw_cleared flag is set)
export function initMockData() {
  // If user deliberately cleared data, respect that choice
  if (localStorage.getItem(KEYS.CLEARED)) return;

  if (!localStorage.getItem(KEYS.RECORDS)) {
    save(KEYS.RECORDS, generateMockRecords());
  }
  if (!localStorage.getItem(KEYS.PROJECTS)) {
    save(KEYS.PROJECTS, defaultProjects);
  }
  if (!localStorage.getItem(KEYS.LEARNING)) {
    save(KEYS.LEARNING, defaultLearning);
  }
  if (!localStorage.getItem(KEYS.NOTES)) {
    save(KEYS.NOTES, defaultNotes);
  }
}

// Wipe all app data and mark as deliberately cleared
export function clearAllData() {
  Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
  // Set the cleared flag so initMockData won't repopulate on reload
  localStorage.setItem(KEYS.CLEARED, '1');
}