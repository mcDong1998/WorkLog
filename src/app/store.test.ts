import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  genId,
  getDailyRecords,
  saveDailyRecord,
  getTodayRecord,
  getProjects,
  addProject,
  updateProject,
  deleteProject,
  getLearningPlans,
  addLearningPlan,
  updateLearningPlan,
  deleteLearningPlan,
  getQuickNotes,
  saveQuickNote,
  deleteQuickNote,
  getSettings,
  saveSettings,
  getWeekRecordCount,
  getWorkdaysThisWeek,
  FEELING_MAP,
  clearAllData,
  KEYS,
  type Project,
  type LearningPlan,
  type DailyRecord,
  type QuickNote,
} from './store';

describe('Store - 工具函数', () => {
  it('genId 应该生成唯一的 ID', () => {
    const ids = new Set();
    for (let i = 0; i < 100; i++) {
      ids.add(genId());
    }
    expect(ids.size).toBe(100);
  });

  it('genId 生成的 ID 应该是字符串', () => {
    const id = genId();
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('FEELING_MAP 应该包含所有心情类型的完整数据', () => {
    const feelings = ['fulfilled', 'okay', 'average', 'poor'] as const;

    feelings.forEach((feeling) => {
      expect(FEELING_MAP[feeling]).toBeDefined();
      expect(FEELING_MAP[feeling]).toHaveProperty('label');
      expect(FEELING_MAP[feeling]).toHaveProperty('color');
      expect(FEELING_MAP[feeling]).toHaveProperty('emoji');
      expect(FEELING_MAP[feeling]).toHaveProperty('value');
    });
  });
});

describe('Store - 每日记录', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('getDailyRecords 空存储时应该返回空数组', () => {
    const records = getDailyRecords();
    expect(records).toEqual([]);
  });

  it('saveDailyRecord 应该保存新记录', () => {
    const record: DailyRecord = {
      id: 'daily_2026-03-18',
      date: '2026-03-18',
      timestamp: Date.now(),
      projects: [],
      communication: { coordination_work: '', waste_time: '无' },
      learning: null,
      tomorrow_goal: '测试目标',
      work_feeling: 'fulfilled',
      completed_at: new Date().toISOString(),
    };

    saveDailyRecord(record);
    const records = getDailyRecords();
    expect(records).toHaveLength(1);
    expect(records[0]).toEqual(record);
  });

  it('saveDailyRecord 更新同日期记录时应该覆盖', () => {
    const record1: DailyRecord = {
      id: 'daily_2026-03-18',
      date: '2026-03-18',
      timestamp: Date.now(),
      projects: [],
      communication: { coordination_work: '', waste_time: '无' },
      learning: null,
      tomorrow_goal: '目标1',
      work_feeling: 'fulfilled',
      completed_at: new Date().toISOString(),
    };

    const record2: DailyRecord = {
      ...record1,
      tomorrow_goal: '目标2',
      work_feeling: 'okay',
    };

    saveDailyRecord(record1);
    saveDailyRecord(record2);

    const records = getDailyRecords();
    expect(records).toHaveLength(1);
    expect(records[0].tomorrow_goal).toBe('目标2');
    expect(records[0].work_feeling).toBe('okay');
  });

  it('getTodayRecord 今日有记录时应该返回', () => {
    const today = new Date().toISOString().split('T')[0];
    const record: DailyRecord = {
      id: `daily_${today}`,
      date: today,
      timestamp: Date.now(),
      projects: [],
      communication: { coordination_work: '', waste_time: '无' },
      learning: null,
      tomorrow_goal: '测试',
      work_feeling: 'fulfilled',
      completed_at: new Date().toISOString(),
    };

    saveDailyRecord(record);
    const todayRecord = getTodayRecord();
    expect(todayRecord).toBeDefined();
    expect(todayRecord?.date).toBe(today);
  });

  it('getTodayRecord 今日无记录时应该返回 undefined', () => {
    const todayRecord = getTodayRecord();
    expect(todayRecord).toBeUndefined();
  });
});

describe('Store - 项目管理', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('getProjects 空存储时应该返回空数组', () => {
    const projects = getProjects();
    expect(projects).toEqual([]);
  });

  it('addProject 应该添加新项目', () => {
    const project: Project = {
      id: 'proj_001',
      name: '测试项目',
      description: '测试描述',
      status: 'active',
      start_date: '2026-03-01',
      planned_end_date: '2026-04-01',
      actual_end_date: null,
      current_progress: 0,
      created_at: new Date().toISOString(),
    };

    addProject(project);
    const projects = getProjects();
    expect(projects).toHaveLength(1);
    expect(projects[0]).toEqual(project);
  });

  it('updateProject 应该更新存在的项目', () => {
    const project: Project = {
      id: 'proj_001',
      name: '测试项目',
      description: '测试描述',
      status: 'active',
      start_date: '2026-03-01',
      planned_end_date: '2026-04-01',
      actual_end_date: null,
      current_progress: 0,
      created_at: new Date().toISOString(),
    };

    addProject(project);

    const updated = { ...project, name: '更新后的项目', current_progress: 50 };
    updateProject(updated);

    const projects = getProjects();
    expect(projects).toHaveLength(1);
    expect(projects[0].name).toBe('更新后的项目');
    expect(projects[0].current_progress).toBe(50);
  });

  it('updateProject 更新不存在的项目时不应该添加新项目', () => {
    const project: Project = {
      id: 'proj_001',
      name: '测试项目',
      description: '测试描述',
      status: 'active',
      start_date: '2026-03-01',
      planned_end_date: '2026-04-01',
      actual_end_date: null,
      current_progress: 0,
      created_at: new Date().toISOString(),
    };

    updateProject(project);
    const projects = getProjects();
    expect(projects).toHaveLength(0);
  });

  it('deleteProject 应该删除存在的项目', () => {
    const project: Project = {
      id: 'proj_001',
      name: '测试项目',
      description: '测试描述',
      status: 'active',
      start_date: '2026-03-01',
      planned_end_date: '2026-04-01',
      actual_end_date: null,
      current_progress: 0,
      created_at: new Date().toISOString(),
    };

    addProject(project);
    expect(getProjects()).toHaveLength(1);

    deleteProject('proj_001');
    expect(getProjects()).toHaveLength(0);
  });

  it('deleteProject 删除不存在的项目时不应该报错', () => {
    expect(() => deleteProject('nonexistent')).not.toThrow();
  });
});

describe('Store - 学习计划', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('getLearningPlans 空存储时应该返回空数组', () => {
    const plans = getLearningPlans();
    expect(plans).toEqual([]);
  });

  it('addLearningPlan 应该添加新计划', () => {
    const plan: LearningPlan = {
      id: 'learn_001',
      name: 'Rust 学习',
      description: '学习 Rust 语言',
      status: 'active',
      start_date: '2026-03-01',
      target_goal: '完成 Rust Book',
      current_progress: 10,
      created_at: new Date().toISOString(),
    };

    addLearningPlan(plan);
    const plans = getLearningPlans();
    expect(plans).toHaveLength(1);
    expect(plans[0]).toEqual(plan);
  });

  it('updateLearningPlan 应该更新存在的计划', () => {
    const plan: LearningPlan = {
      id: 'learn_001',
      name: 'Rust 学习',
      description: '学习 Rust 语言',
      status: 'active',
      start_date: '2026-03-01',
      target_goal: '完成 Rust Book',
      current_progress: 10,
      created_at: new Date().toISOString(),
    };

    addLearningPlan(plan);

    const updated = { ...plan, current_progress: 50 };
    updateLearningPlan(updated);

    const plans = getLearningPlans();
    expect(plans[0].current_progress).toBe(50);
  });

  it('deleteLearningPlan 应该删除存在的计划', () => {
    const plan: LearningPlan = {
      id: 'learn_001',
      name: 'Rust 学习',
      description: '学习 Rust 语言',
      status: 'active',
      start_date: '2026-03-01',
      target_goal: '完成 Rust Book',
      current_progress: 10,
      created_at: new Date().toISOString(),
    };

    addLearningPlan(plan);
    expect(getLearningPlans()).toHaveLength(1);

    deleteLearningPlan('learn_001');
    expect(getLearningPlans()).toHaveLength(0);
  });
});

describe('Store - 随手记', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('getQuickNotes 空存储时应该返回空数组', () => {
    const notes = getQuickNotes();
    expect(notes).toEqual([]);
  });

  it('saveQuickNote 应该将笔记添加到开头', () => {
    const note1: QuickNote = {
      id: 'note_001',
      content: '第一条笔记',
      created_at: new Date().toISOString(),
      tags: [],
    };

    const note2: QuickNote = {
      id: 'note_002',
      content: '第二条笔记',
      created_at: new Date().toISOString(),
      tags: [],
    };

    saveQuickNote(note1);
    saveQuickNote(note2);

    const notes = getQuickNotes();
    expect(notes).toHaveLength(2);
    expect(notes[0].id).toBe('note_002'); // 最新笔记在前
    expect(notes[1].id).toBe('note_001');
  });

  it('deleteQuickNote 应该删除存在的笔记', () => {
    const note: QuickNote = {
      id: 'note_001',
      content: '测试笔记',
      created_at: new Date().toISOString(),
      tags: [],
    };

    saveQuickNote(note);
    expect(getQuickNotes()).toHaveLength(1);

    deleteQuickNote('note_001');
    expect(getQuickNotes()).toHaveLength(0);
  });

  it('deleteQuickNote 删除不存在的笔记时不应该报错', () => {
    expect(() => deleteQuickNote('nonexistent')).not.toThrow();
  });
});

describe('Store - 设置', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('getSettings 无存储时应该返回默认值', () => {
    const settings = getSettings();
    expect(settings.reminder.enabled).toBe(true);
    expect(settings.reminder.time).toBe('18:00');
    expect(settings.reminder.workdays_only).toBe(true);
  });

  it('saveSettings 和 getSettings 应该正确保存和读取', () => {
    const settings = {
      reminder: {
        enabled: false,
        time: '09:00',
        workdays_only: false,
      },
    };

    saveSettings(settings);
    const retrieved = getSettings();
    expect(retrieved).toEqual(settings);
  });
});

describe('Store - 辅助函数', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('clearAllData 应该清空所有数据', () => {
    const record: DailyRecord = {
      id: 'daily_2026-03-18',
      date: '2026-03-18',
      timestamp: Date.now(),
      projects: [],
      communication: { coordination_work: '', waste_time: '无' },
      learning: null,
      tomorrow_goal: '测试',
      work_feeling: 'fulfilled',
      completed_at: new Date().toISOString(),
    };

    saveDailyRecord(record);
    expect(getDailyRecords()).toHaveLength(1);

    clearAllData();
    expect(getDailyRecords()).toHaveLength(0);
    expect(localStorage.getItem(KEYS.CLEARED)).toBe('1');
  });
});
