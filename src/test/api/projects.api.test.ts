/**
 * API 测试 - 项目管理
 * 测试点: TP-API-PROJ-01 ~ TP-API-PROJ-05
 *
 * 本文件测试 store 层函数的真实 localStorage 行为
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  getProjects,
  addProject,
  updateProject,
  deleteProject,
  saveProjects,
  KEYS,
  type Project,
} from '../../app/store';

describe('API - 项目管理 (Projects API)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  /**
   * TP-API-PROJ-01: 获取项目列表
   * 测试场景: 空列表、多项目
   */
  describe('TP-API-PROJ-01: 获取项目列表 getProjects()', () => {
    it('空存储时应该返回空数组', () => {
      const projects = getProjects();
      expect(projects).toEqual([]);
      expect(Array.isArray(projects)).toBe(true);
    });

    it('多项目时应该正确返回所有项目', () => {
      const projects: Project[] = [
        {
          id: 'proj_001',
          name: '项目A',
          description: '描述A',
          status: 'active',
          start_date: '2026-01-01',
          planned_end_date: '2026-03-01',
          actual_end_date: null,
          current_progress: 50,
          created_at: '2026-01-01T00:00:00',
        },
        {
          id: 'proj_002',
          name: '项目B',
          description: '描述B',
          status: 'completed',
          start_date: '2026-01-15',
          planned_end_date: '2026-02-15',
          actual_end_date: '2026-02-14',
          current_progress: 100,
          created_at: '2026-01-15T00:00:00',
        },
      ];

      localStorage.setItem(KEYS.PROJECTS, JSON.stringify(projects));

      const result = getProjects();
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('项目A');
      expect(result[1].status).toBe('completed');
    });

    it('存储数据损坏时应该返回空数组', () => {
      localStorage.setItem(KEYS.PROJECTS, 'not valid json');

      const projects = getProjects();
      expect(projects).toEqual([]);
    });
  });

  /**
   * TP-API-PROJ-02: 添加项目
   * 测试场景: 正常添加、重复ID
   */
  describe('TP-API-PROJ-02: 添加项目 addProject()', () => {
    it('正常添加时应该添加到存储末尾', () => {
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

      const stored = localStorage.getItem(KEYS.PROJECTS);
      const projects = JSON.parse(stored!);
      expect(projects).toHaveLength(1);
      expect(projects[0].id).toBe('proj_001');
    });

    it('添加多个项目时应该正确追加', () => {
      const project1: Project = {
        id: 'proj_001',
        name: '项目1',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        planned_end_date: '2026-04-01',
        actual_end_date: null,
        current_progress: 0,
        created_at: '2026-03-01T00:00:00',
      };

      const project2: Project = {
        id: 'proj_002',
        name: '项目2',
        description: '',
        status: 'active',
        start_date: '2026-03-15',
        planned_end_date: '2026-05-01',
        actual_end_date: null,
        current_progress: 0,
        created_at: '2026-03-15T00:00:00',
      };

      addProject(project1);
      addProject(project2);

      const projects = getProjects();
      expect(projects).toHaveLength(2);
      expect(projects[0].name).toBe('项目1');
      expect(projects[1].name).toBe('项目2');
    });

    it('添加重复ID的项目时应该允许（业务逻辑不检查重复）', () => {
      const project1: Project = {
        id: 'proj_001',
        name: '项目1',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        planned_end_date: '2026-04-01',
        actual_end_date: null,
        current_progress: 0,
        created_at: '2026-03-01T00:00:00',
      };

      const project2: Project = {
        id: 'proj_001',
        name: '项目2',
        description: '',
        status: 'active',
        start_date: '2026-03-15',
        planned_end_date: '2026-05-01',
        actual_end_date: null,
        current_progress: 0,
        created_at: '2026-03-15T00:00:00',
      };

      addProject(project1);
      addProject(project2);

      // addProject 不检查重复ID，会添加两条
      const projects = getProjects();
      expect(projects).toHaveLength(2);
    });
  });

  /**
   * TP-API-PROJ-03: 更新项目
   * 测试场景: 存在更新、不存在
   */
  describe('TP-API-PROJ-03: 更新项目 updateProject()', () => {
    it('存在的项目应该被更新', () => {
      const project: Project = {
        id: 'proj_001',
        name: '原始名称',
        description: '原始描述',
        status: 'active',
        start_date: '2026-03-01',
        planned_end_date: '2026-04-01',
        actual_end_date: null,
        current_progress: 0,
        created_at: '2026-03-01T00:00:00',
      };

      addProject(project);

      const updated: Project = {
        ...project,
        name: '更新后的名称',
        current_progress: 50,
      };

      updateProject(updated);

      const projects = getProjects();
      expect(projects).toHaveLength(1);
      expect(projects[0].name).toBe('更新后的名称');
      expect(projects[0].current_progress).toBe(50);
    });

    it('不存在的项目不应该添加新项目', () => {
      const project: Project = {
        id: 'nonexistent',
        name: '不存在的项目',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        planned_end_date: '2026-04-01',
        actual_end_date: null,
        current_progress: 0,
        created_at: '2026-03-01T00:00:00',
      };

      updateProject(project);

      const projects = getProjects();
      expect(projects).toHaveLength(0);
    });

    it('更新项目状态应该正确保存', () => {
      const project: Project = {
        id: 'proj_001',
        name: '项目',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        planned_end_date: '2026-04-01',
        actual_end_date: null,
        current_progress: 80,
        created_at: '2026-03-01T00:00:00',
      };

      addProject(project);

      const completed: Project = {
        ...project,
        status: 'completed',
        actual_end_date: '2026-03-15',
        current_progress: 100,
      };

      updateProject(completed);

      const projects = getProjects();
      expect(projects[0].status).toBe('completed');
      expect(projects[0].actual_end_date).toBe('2026-03-15');
    });
  });

  /**
   * TP-API-PROJ-04: 删除项目
   * 测试场景: 存在删除、不存在
   */
  describe('TP-API-PROJ-04: 删除项目 deleteProject()', () => {
    it('存在的项目应该被删除', () => {
      const project: Project = {
        id: 'proj_001',
        name: '测试项目',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        planned_end_date: '2026-04-01',
        actual_end_date: null,
        current_progress: 0,
        created_at: '2026-03-01T00:00:00',
      };

      addProject(project);
      expect(getProjects()).toHaveLength(1);

      deleteProject('proj_001');

      const projects = getProjects();
      expect(projects).toHaveLength(0);
    });

    it('删除不存在的项目时不应该报错', () => {
      expect(() => deleteProject('nonexistent')).not.toThrow();
    });

    it('删除一个项目后其他项目应该保留', () => {
      const project1: Project = {
        id: 'proj_001',
        name: '项目1',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        planned_end_date: '2026-04-01',
        actual_end_date: null,
        current_progress: 0,
        created_at: '2026-03-01T00:00:00',
      };

      const project2: Project = {
        id: 'proj_002',
        name: '项目2',
        description: '',
        status: 'active',
        start_date: '2026-03-15',
        planned_end_date: '2026-05-01',
        actual_end_date: null,
        current_progress: 0,
        created_at: '2026-03-15T00:00:00',
      };

      addProject(project1);
      addProject(project2);

      deleteProject('proj_001');

      const projects = getProjects();
      expect(projects).toHaveLength(1);
      expect(projects[0].id).toBe('proj_002');
    });
  });

  /**
   * TP-API-PROJ-05: 项目状态变更
   * 测试场景: active→completed
   */
  describe('TP-API-PROJ-05: 项目状态变更 updateProject()', () => {
    it('状态从 active 变为 completed 应该正确更新', () => {
      const project: Project = {
        id: 'proj_001',
        name: '进行中的项目',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        planned_end_date: '2026-04-01',
        actual_end_date: null,
        current_progress: 80,
        created_at: '2026-03-01T00:00:00',
      };

      addProject(project);

      const completed: Project = {
        ...project,
        status: 'completed',
        actual_end_date: new Date().toISOString().split('T')[0],
        current_progress: 100,
      };

      updateProject(completed);

      const projects = getProjects();
      expect(projects[0].status).toBe('completed');
      expect(projects[0].current_progress).toBe(100);
      expect(projects[0].actual_end_date).toBeDefined();
    });

    it('状态从 active 变为 paused 应该正确更新', () => {
      const project: Project = {
        id: 'proj_001',
        name: '项目',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        planned_end_date: '2026-04-01',
        actual_end_date: null,
        current_progress: 50,
        created_at: '2026-03-01T00:00:00',
      };

      addProject(project);

      const paused: Project = {
        ...project,
        status: 'paused',
      };

      updateProject(paused);

      const projects = getProjects();
      expect(projects[0].status).toBe('paused');
    });
  });
});
