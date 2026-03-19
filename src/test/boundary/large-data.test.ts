import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getDailyRecords,
  saveDailyRecord,
  getProjects,
  addProject,
  getLearningPlans,
  addLearningPlan,
  getQuickNotes,
  saveQuickNote,
  getWeekRecordCount,
  type DailyRecord,
  type Project,
  type LearningPlan,
  type QuickNote,
} from '../../app/store';

describe('边界测试 - 大数据量处理', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('大量记录存储', () => {
    it('应该能够存储 100 条每日记录', () => {
      const records: DailyRecord[] = [];

      for (let i = 0; i < 100; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        const record: DailyRecord = {
          id: `daily_${dateStr}`,
          date: dateStr,
          timestamp: date.getTime(),
          projects: [
            {
              project_id: `proj_${i}`,
              project_name: `项目 ${i}`,
              content: `工作内容 ${i}`,
              progress: i % 100,
              progress_delta: 1,
              output: `输出 ${i}`,
            },
          ],
          communication: {
            coordination_work: `协调工作 ${i}`,
            waste_time: i % 2 === 0 ? '无' : '0-30分钟',
          },
          learning:
            i % 3 === 0
              ? {
                  learning_id: `learn_${i}`,
                  learning_name: `学习 ${i}`,
                  content: `学习内容 ${i}`,
                }
              : null,
          tomorrow_goal: `明日目标 ${i}`,
          work_feeling: ['fulfilled', 'okay', 'average', 'poor'][
            i % 4
          ] as DailyRecord['work_feeling'],
          completed_at: `${dateStr}T18:00:00`,
        };

        saveDailyRecord(record);
        records.push(record);
      }

      const retrieved = getDailyRecords();
      expect(retrieved).toHaveLength(100);
    });

    it('应该能够存储 500 条每日记录', () => {
      for (let i = 0; i < 500; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        const record: DailyRecord = {
          id: `daily_${dateStr}`,
          date: dateStr,
          timestamp: date.getTime(),
          projects: [],
          communication: { coordination_work: '', waste_time: '无' },
          learning: null,
          tomorrow_goal: `目标 ${i}`,
          work_feeling: 'okay',
          completed_at: `${dateStr}T18:00:00`,
        };

        saveDailyRecord(record);
      }

      const retrieved = getDailyRecords();
      expect(retrieved).toHaveLength(500);
    });

    it('应该能够存储 1000 条每日记录', () => {
      const startTime = Date.now();

      for (let i = 0; i < 1000; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        const record: DailyRecord = {
          id: `daily_${dateStr}`,
          date: dateStr,
          timestamp: date.getTime(),
          projects: [],
          communication: { coordination_work: '', waste_time: '无' },
          learning: null,
          tomorrow_goal: `目标 ${i}`,
          work_feeling: 'okay',
          completed_at: `${dateStr}T18:00:00`,
        };

        saveDailyRecord(record);
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      const retrieved = getDailyRecords();
      expect(retrieved).toHaveLength(1000);
      // 1000 条记录的存储时间应该在合理范围内（< 5 秒）
      expect(duration).toBeLessThan(5000);
    });
  });

  describe('大量项目存储', () => {
    it('应该能够存储 50 个项目', () => {
      for (let i = 0; i < 50; i++) {
        const project: Project = {
          id: `proj_${i}`,
          name: `项目 ${i}`,
          description: `项目描述 ${i}`.repeat(10), // 较长的描述
          status: i % 3 === 0 ? 'completed' : i % 2 === 0 ? 'active' : 'paused',
          start_date: '2026-01-01',
          planned_end_date: '2026-12-31',
          actual_end_date: i % 3 === 0 ? '2026-06-01' : null,
          current_progress: i % 101,
          created_at: new Date().toISOString(),
        };

        addProject(project);
      }

      const projects = getProjects();
      expect(projects).toHaveLength(50);
    });

    it('应该能够存储 100 个项目', () => {
      for (let i = 0; i < 100; i++) {
        const project: Project = {
          id: `proj_${i}`,
          name: `项目 ${i}`,
          description: `描述 ${i}`,
          status: 'active',
          start_date: '2026-01-01',
          planned_end_date: '2026-12-31',
          actual_end_date: null,
          current_progress: i,
          created_at: new Date().toISOString(),
        };

        addProject(project);
      }

      const projects = getProjects();
      expect(projects).toHaveLength(100);
    });
  });

  describe('大量学习计划存储', () => {
    it('应该能够存储 30 个学习计划', () => {
      for (let i = 0; i < 30; i++) {
        const plan: LearningPlan = {
          id: `learn_${i}`,
          name: `学习计划 ${i}`,
          description: `学习描述 ${i}`.repeat(5),
          status: 'active',
          start_date: '2026-01-01',
          target_goal: `目标 ${i}`,
          current_progress: i * 3,
          created_at: new Date().toISOString(),
        };

        addLearningPlan(plan);
      }

      const plans = getLearningPlans();
      expect(plans).toHaveLength(30);
    });
  });

  describe('大量笔记存储', () => {
    it('应该能够存储 100 条笔记', () => {
      for (let i = 0; i < 100; i++) {
        const note: QuickNote = {
          id: `note_${i}`,
          content: `笔记内容 ${i}`.repeat(5),
          created_at: new Date().toISOString(),
          tags: [`标签${i % 5}`, `分类${i % 3}`],
        };

        saveQuickNote(note);
      }

      const notes = getQuickNotes();
      expect(notes).toHaveLength(100);
    });

    it('最新笔记应该排在前面', () => {
      const note1: QuickNote = {
        id: 'note_1',
        content: '第一条',
        created_at: '2026-03-18T10:00:00',
        tags: [],
      };

      const note2: QuickNote = {
        id: 'note_2',
        content: '第二条',
        created_at: '2026-03-18T11:00:00',
        tags: [],
      };

      saveQuickNote(note1);
      saveQuickNote(note2);

      const notes = getQuickNotes();
      expect(notes[0].id).toBe('note_2');
      expect(notes[1].id).toBe('note_1');
    });
  });

  describe('大数据导出', () => {
    it('应该能够序列化大量数据为 JSON', () => {
      // 添加 100 条记录
      for (let i = 0; i < 100; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        const record: DailyRecord = {
          id: `daily_${dateStr}`,
          date: dateStr,
          timestamp: date.getTime(),
          projects: [
            {
              project_id: `proj_${i}`,
              project_name: `项目 ${i}`,
              content: `内容 ${i}`,
              progress: i % 100,
              progress_delta: 1,
              output: `输出 ${i}`,
            },
          ],
          communication: {
            coordination_work: `协调 ${i}`,
            waste_time: '无',
          },
          learning: null,
          tomorrow_goal: `目标 ${i}`,
          work_feeling: 'okay',
          completed_at: `${dateStr}T18:00:00`,
        };

        saveDailyRecord(record);
      }

      const records = getDailyRecords();

      // 验证可以序列化为 JSON
      expect(() => JSON.stringify(records)).not.toThrow();

      const jsonStr = JSON.stringify(records);
      expect(jsonStr.length).toBeGreaterThan(0);
    });

    it('导出的 JSON 应该可以被正确解析', () => {
      const record: DailyRecord = {
        id: 'daily_test',
        date: '2026-03-18',
        timestamp: Date.now(),
        projects: [
          {
            project_id: 'proj_1',
            project_name: '测试项目',
            content: '测试内容',
            progress: 50,
            progress_delta: 5,
            output: '测试输出',
          },
        ],
        communication: {
          coordination_work: '测试协调',
          waste_time: '无',
        },
        learning: {
          learning_id: 'learn_1',
          learning_name: '测试学习',
          content: '测试学习内容',
        },
        tomorrow_goal: '测试目标',
        work_feeling: 'fulfilled',
        completed_at: '2026-03-18T18:00:00',
      };

      saveDailyRecord(record);

      const records = getDailyRecords();
      const jsonStr = JSON.stringify(records);
      const parsed = JSON.parse(jsonStr) as DailyRecord[];

      expect(parsed).toHaveLength(1);
      expect(parsed[0].id).toBe(record.id);
      expect(parsed[0].projects[0].project_name).toBe('测试项目');
    });
  });

  describe('搜索性能测试', () => {
    it('在 500 条记录中查找应该快速完成', () => {
      // 添加 500 条记录
      for (let i = 0; i < 500; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        const record: DailyRecord = {
          id: `daily_${dateStr}`,
          date: dateStr,
          timestamp: date.getTime(),
          projects: [],
          communication: { coordination_work: '', waste_time: '无' },
          learning: null,
          tomorrow_goal: `目标 ${i}`,
          work_feeling: 'okay',
          completed_at: `${dateStr}T18:00:00`,
        };

        saveDailyRecord(record);
      }

      const startTime = Date.now();
      const records = getDailyRecords();

      // 模拟搜索 - 查找特定日期的记录
      const found = records.find((r) => r.date === '2026-03-18');

      const endTime = Date.now();
      const duration = endTime - startTime;

      expect(duration).toBeLessThan(100); // 搜索应该在 100ms 内完成
    });
  });

  describe('本周记录统计性能', () => {
    it('在大量记录中计算本周记录应该快速完成', () => {
      // 添加过去 365 天的记录
      for (let i = 0; i < 365; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        const record: DailyRecord = {
          id: `daily_${dateStr}`,
          date: dateStr,
          timestamp: date.getTime(),
          projects: [],
          communication: { coordination_work: '', waste_time: '无' },
          learning: null,
          tomorrow_goal: `目标 ${i}`,
          work_feeling: 'okay',
          completed_at: `${dateStr}T18:00:00`,
        };

        saveDailyRecord(record);
      }

      const startTime = Date.now();
      const count = getWeekRecordCount();
      const endTime = Date.now();

      const duration = endTime - startTime;

      expect(count).toBeGreaterThanOrEqual(0);
      expect(duration).toBeLessThan(100); // 统计应该在 100ms 内完成
    });
  });

  describe('超长文本处理', () => {
    it('应该能够存储超长笔记内容', () => {
      const longContent = '这是一个很长的笔记。'.repeat(1000); // 约 15000 字符

      const note: QuickNote = {
        id: 'note_long',
        content: longContent,
        created_at: new Date().toISOString(),
        tags: [],
      };

      saveQuickNote(note);

      const notes = getQuickNotes();
      expect(notes[0].content.length).toBe(longContent.length);
    });

    it('应该能够存储包含大量标签的笔记', () => {
      const manyTags = Array.from({ length: 50 }, (_, i) => `标签${i}`);

      const note: QuickNote = {
        id: 'note_tags',
        content: '有很多标签的笔记',
        created_at: new Date().toISOString(),
        tags: manyTags,
      };

      saveQuickNote(note);

      const notes = getQuickNotes();
      expect(notes[0].tags).toHaveLength(50);
    });
  });

  describe('边界数据组合', () => {
    it('应该能够处理同时存在大量各类数据的情况', () => {
      // 100 条记录
      for (let i = 0; i < 100; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        saveDailyRecord({
          id: `daily_${dateStr}`,
          date: dateStr,
          timestamp: date.getTime(),
          projects: [],
          communication: { coordination_work: '', waste_time: '无' },
          learning: null,
          tomorrow_goal: `目标 ${i}`,
          work_feeling: 'okay',
          completed_at: `${dateStr}T18:00:00`,
        });
      }

      // 20 个项目
      for (let i = 0; i < 20; i++) {
        addProject({
          id: `proj_${i}`,
          name: `项目 ${i}`,
          description: `描述 ${i}`,
          status: 'active',
          start_date: '2026-01-01',
          planned_end_date: '2026-12-31',
          actual_end_date: null,
          current_progress: i * 5,
          created_at: new Date().toISOString(),
        });
      }

      // 10 个学习计划
      for (let i = 0; i < 10; i++) {
        addLearningPlan({
          id: `learn_${i}`,
          name: `学习 ${i}`,
          description: `学习描述 ${i}`,
          status: 'active',
          start_date: '2026-01-01',
          target_goal: `目标 ${i}`,
          current_progress: i * 10,
          created_at: new Date().toISOString(),
        });
      }

      // 50 条笔记
      for (let i = 0; i < 50; i++) {
        saveQuickNote({
          id: `note_${i}`,
          content: `笔记 ${i}`,
          created_at: new Date().toISOString(),
          tags: [`标签${i % 5}`],
        });
      }

      expect(getDailyRecords()).toHaveLength(100);
      expect(getProjects()).toHaveLength(20);
      expect(getLearningPlans()).toHaveLength(10);
      expect(getQuickNotes()).toHaveLength(50);
    });
  });
});
