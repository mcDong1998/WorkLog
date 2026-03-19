/**
 * API 测试 - 学习计划
 * 测试点: TP-API-LEARN-01 ~ TP-API-LEARN-04
 *
 * 本文件测试 store 层函数的真实 localStorage 行为
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  getLearningPlans,
  addLearningPlan,
  updateLearningPlan,
  deleteLearningPlan,
  KEYS,
  type LearningPlan,
} from '../../app/store';

describe('API - 学习计划 (Learning Plans API)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  /**
   * TP-API-LEARN-01: 获取学习计划
   * 测试场景: 列表获取
   */
  describe('TP-API-LEARN-01: 获取学习计划 getLearningPlans()', () => {
    it('空存储时应该返回空数组', () => {
      const plans = getLearningPlans();
      expect(plans).toEqual([]);
      expect(Array.isArray(plans)).toBe(true);
    });

    it('多个学习计划时应该正确返回', () => {
      const plans: LearningPlan[] = [
        {
          id: 'learn_001',
          name: 'Rust 编程',
          description: '学习 Rust 语言',
          status: 'active',
          start_date: '2026-01-01',
          target_goal: '完成 Rust Book',
          current_progress: 30,
          created_at: '2026-01-01T00:00:00',
        },
        {
          id: 'learn_002',
          name: '系统设计',
          description: '学习系统设计',
          status: 'active',
          start_date: '2026-02-01',
          target_goal: '完成 5 个案例',
          current_progress: 60,
          created_at: '2026-02-01T00:00:00',
        },
        {
          id: 'learn_003',
          name: '已完成的课程',
          description: '完成的课程',
          status: 'completed',
          start_date: '2025-12-01',
          target_goal: '完成课程',
          current_progress: 100,
          created_at: '2025-12-01T00:00:00',
        },
      ];

      localStorage.setItem(KEYS.LEARNING, JSON.stringify(plans));

      const result = getLearningPlans();
      expect(result).toHaveLength(3);
      expect(result[0].name).toBe('Rust 编程');
      expect(result[2].status).toBe('completed');
    });

    it('存储数据损坏时应该返回空数组', () => {
      localStorage.setItem(KEYS.LEARNING, 'invalid json');

      const plans = getLearningPlans();
      expect(plans).toEqual([]);
    });
  });

  /**
   * TP-API-LEARN-02: 添加学习计划
   * 测试场景: 正常添加
   */
  describe('TP-API-LEARN-02: 添加学习计划 addLearningPlan()', () => {
    it('正常添加时应该添加到存储', () => {
      const plan: LearningPlan = {
        id: 'learn_001',
        name: 'TypeScript 进阶',
        description: '深入学习 TypeScript',
        status: 'active',
        start_date: '2026-03-01',
        target_goal: '完成高级类型学习',
        current_progress: 0,
        created_at: new Date().toISOString(),
      };

      addLearningPlan(plan);

      const stored = localStorage.getItem(KEYS.LEARNING);
      const plans = JSON.parse(stored!);
      expect(plans).toHaveLength(1);
      expect(plans[0].id).toBe('learn_001');
      expect(plans[0].name).toBe('TypeScript 进阶');
    });

    it('添加多个学习计划时应该正确追加', () => {
      const plan1: LearningPlan = {
        id: 'learn_001',
        name: '计划1',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        target_goal: '目标1',
        current_progress: 0,
        created_at: '2026-03-01T00:00:00',
      };

      const plan2: LearningPlan = {
        id: 'learn_002',
        name: '计划2',
        description: '',
        status: 'active',
        start_date: '2026-03-15',
        target_goal: '目标2',
        current_progress: 0,
        created_at: '2026-03-15T00:00:00',
      };

      addLearningPlan(plan1);
      addLearningPlan(plan2);

      const plans = getLearningPlans();
      expect(plans).toHaveLength(2);
    });
  });

  /**
   * TP-API-LEARN-03: 更新学习计划
   * 测试场景: 进度更新
   */
  describe('TP-API-LEARN-03: 更新学习计划 updateLearningPlan()', () => {
    it('存在的学习计划应该被更新', () => {
      const plan: LearningPlan = {
        id: 'learn_001',
        name: 'Rust 学习',
        description: '学习 Rust',
        status: 'active',
        start_date: '2026-03-01',
        target_goal: '完成 Rust Book',
        current_progress: 10,
        created_at: '2026-03-01T00:00:00',
      };

      addLearningPlan(plan);

      const updated: LearningPlan = {
        ...plan,
        current_progress: 50,
      };

      updateLearningPlan(updated);

      const plans = getLearningPlans();
      expect(plans).toHaveLength(1);
      expect(plans[0].current_progress).toBe(50);
    });

    it('进度更新为 100 时状态应该保持 active（需要手动更新状态）', () => {
      const plan: LearningPlan = {
        id: 'learn_001',
        name: '学习计划',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        target_goal: '目标',
        current_progress: 90,
        created_at: '2026-03-01T00:00:00',
      };

      addLearningPlan(plan);

      const updated: LearningPlan = {
        ...plan,
        current_progress: 100,
      };

      updateLearningPlan(updated);

      const plans = getLearningPlans();
      expect(plans[0].current_progress).toBe(100);
      // 注意: store 不自动更新状态，这是业务逻辑
      expect(plans[0].status).toBe('active');
    });

    it('不存在的学习计划不应该添加', () => {
      const plan: LearningPlan = {
        id: 'nonexistent',
        name: '不存在的计划',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        target_goal: '目标',
        current_progress: 0,
        created_at: '2026-03-01T00:00:00',
      };

      updateLearningPlan(plan);

      const plans = getLearningPlans();
      expect(plans).toHaveLength(0);
    });
  });

  /**
   * TP-API-LEARN-04: 删除学习计划
   * 测试场景: 正常删除
   */
  describe('TP-API-LEARN-04: 删除学习计划 deleteLearningPlan()', () => {
    it('存在的学习计划应该被删除', () => {
      const plan: LearningPlan = {
        id: 'learn_001',
        name: '测试计划',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        target_goal: '目标',
        current_progress: 0,
        created_at: '2026-03-01T00:00:00',
      };

      addLearningPlan(plan);
      expect(getLearningPlans()).toHaveLength(1);

      deleteLearningPlan('learn_001');

      const plans = getLearningPlans();
      expect(plans).toHaveLength(0);
    });

    it('删除不存在的学习计划时不应该报错', () => {
      expect(() => deleteLearningPlan('nonexistent')).not.toThrow();
    });

    it('删除一个计划后其他计划应该保留', () => {
      const plan1: LearningPlan = {
        id: 'learn_001',
        name: '计划1',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        target_goal: '目标',
        current_progress: 0,
        created_at: '2026-03-01T00:00:00',
      };

      const plan2: LearningPlan = {
        id: 'learn_002',
        name: '计划2',
        description: '',
        status: 'active',
        start_date: '2026-03-15',
        target_goal: '目标',
        current_progress: 0,
        created_at: '2026-03-15T00:00:00',
      };

      addLearningPlan(plan1);
      addLearningPlan(plan2);

      deleteLearningPlan('learn_001');

      const plans = getLearningPlans();
      expect(plans).toHaveLength(1);
      expect(plans[0].id).toBe('learn_002');
    });
  });
});
