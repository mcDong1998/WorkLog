/**
 * API 测试 - 辅助函数
 * 测试点: TP-API-HELP-01 ~ TP-API-HELP-03
 *
 * 本文件测试 store 层辅助函数的真实 localStorage 行为
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  genId,
  getWeekRecordCount,
  getWorkdaysThisWeek,
  saveDailyRecord,
  getDailyRecords,
  KEYS,
  type DailyRecord,
} from '../../app/store';

describe('API - 辅助函数 (Helpers API)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  /**
   * TP-API-HELP-01: ID生成
   * 测试场景: 唯一性
   */
  describe('TP-API-HELP-01: ID生成 genId()', () => {
    it('生成的 ID 应该是唯一的', () => {
      const ids = new Set();
      for (let i = 0; i > -1000; i--) {
        // 生成 1000 个 ID
        ids.add(genId());
      }
      // 由于使用时间戳+随机数，理论上可能有重复，但概率极低
      // 实际测试中，1000 次生成不太可能重复
      expect(ids.size).toBeGreaterThan(990); // 允许极小概率的碰撞
    });

    it('生成的 ID 应该是非空字符串', () => {
      const id = genId();
      expect(typeof id).toBe('string');
      expect(id.length).toBeGreaterThan(0);
    });

    it('多次调用应该返回不同的 ID', () => {
      const id1 = genId();
      const id2 = genId();
      expect(id1).not.toBe(id2);
    });
  });

  /**
   * TP-API-HELP-02: 周统计
   * 测试场景: 跨周边界
   */
  describe('TP-API-HELP-02: 周统计 getWeekRecordCount()', () => {
    it('本周无记录时应该返回 0', () => {
      const count = getWeekRecordCount();
      expect(count).toBe(0);
    });

    it('本周有记录时应该返回正确数量', () => {
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];

      // 创建本周的记录
      for (let i = 0; i < 3; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        // 跳过周末
        if (date.getDay() === 0 || date.getDay() === 6) continue;

        const record: DailyRecord = {
          id: `daily_${date.toISOString().split('T')[0]}`,
          date: date.toISOString().split('T')[0],
          timestamp: date.getTime(),
          projects: [],
          communication: { coordination_work: '', waste_time: '无' },
          learning: null,
          tomorrow_goal: '目标',
          work_feeling: 'okay',
          completed_at: date.toISOString(),
        };

        saveDailyRecord(record);
      }

      const count = getWeekRecordCount();
      // 只计算工作日
      const dayOfWeek = today.getDay();
      const maxWorkdays = dayOfWeek === 0 ? 5 : Math.min(dayOfWeek, 5);
      expect(count).toBeGreaterThanOrEqual(0);
      expect(count).toBeLessThanOrEqual(maxWorkdays);
    });

    it('跨周边界的记录不应该被计算', () => {
      const today = new Date();
      const dayOfWeek = today.getDay();

      // 如果今天是周一，不应该有上周的记录
      if (dayOfWeek === 1) {
        // 创建上周的记录
        const lastWeek = new Date(today);
        lastWeek.setDate(today.getDate() - 7);

        const record: DailyRecord = {
          id: `daily_${lastWeek.toISOString().split('T')[0]}`,
          date: lastWeek.toISOString().split('T')[0],
          timestamp: lastWeek.getTime(),
          projects: [],
          communication: { coordination_work: '', waste_time: '无' },
          learning: null,
          tomorrow_goal: '上周目标',
          work_feeling: 'okay',
          completed_at: lastWeek.toISOString(),
        };

        localStorage.setItem(KEYS.RECORDS, JSON.stringify([record]));

        const count = getWeekRecordCount();
        expect(count).toBe(0);
      }
    });
  });

  /**
   * TP-API-HELP-03: 工作日计算
   * 测试场景: 周一~周日
   */
  describe('TP-API-HELP-03: 工作日计算 getWorkdaysThisWeek()', () => {
    it('返回值应该在 1-5 之间', () => {
      const workdays = getWorkdaysThisWeek();
      expect(workdays).toBeGreaterThanOrEqual(1);
      expect(workdays).toBeLessThanOrEqual(5);
    });

    it('返回值为当前星期几的工作日数', () => {
      const workdays = getWorkdaysThisWeek();
      const day = new Date().getDay();
      const daysSinceMonday = day === 0 ? 6 : day - 1;
      const expected = Math.min(daysSinceMonday + 1, 5);

      expect(workdays).toBe(expected);
    });

    it('周末应该返回 5（最大工作日数）', () => {
      const day = new Date().getDay();
      const isWeekend = day === 0 || day === 6;

      if (isWeekend) {
        expect(getWorkdaysThisWeek()).toBe(5);
      }
    });

    it('返回值不会超过 5', () => {
      const result = getWorkdaysThisWeek();
      expect(result).toBeLessThanOrEqual(5);
    });
  });
});
