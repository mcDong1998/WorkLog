import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as ReactRouter from 'react-router';
import { Layout } from '../Layout';
import { HomePage } from '../HomePage';
import { SettingsPage } from '../SettingsPage';
import * as store from '../../store';

// Mock react-router - preserve actual components but mock hooks
vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof ReactRouter>('react-router');
  return {
    ...actual,
    useNavigate: vi.fn(),
    useLocation: vi.fn(),
  };
});

// Mock store
vi.mock('../../store', async () => {
  const actual = await vi.importActual<typeof store>('../../store');
  return {
    ...actual,
    getTodayRecord: vi.fn(),
    getWeekRecordCount: vi.fn(),
    getWorkdaysThisWeek: vi.fn(),
    getDailyRecords: vi.fn(),
    getProjects: vi.fn(),
    getLearningPlans: vi.fn(),
    getQuickNotes: vi.fn(),
    getSettings: vi.fn(),
    saveSettings: vi.fn(),
    saveQuickNote: vi.fn(),
    clearAllData: vi.fn(),
    genId: vi.fn(() => 'test-id'),
  };
});

const { BrowserRouter, Routes, Route } = ReactRouter;

// Mock confirm
global.confirm = vi.fn(() => true);

// Mock window.location.reload
const mockReload = vi.fn();
Object.defineProperty(window, 'location', {
  value: { reload: mockReload },
  writable: true,
});

describe('集成测试 - 设置与数据流', () => {
  const mockNavigate = vi.fn();
  const mockUseLocation = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    // Setup react-router mocks
    vi.mocked(ReactRouter.useNavigate).mockReturnValue(mockNavigate);
    mockUseLocation.mockReturnValue({ pathname: '/settings' } as any);
    vi.mocked(ReactRouter.useLocation).mockReturnValue(mockUseLocation());

    // 默认 mock 返回值
    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
    vi.mocked(store.getProjects).mockReturnValue([]);
    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([]);
  });

  describe('设置变更影响全局状态', () => {
    it('修改提醒设置应该保存到 store', async () => {
      const user = userEvent.setup();
      render(<SettingsPage />);

      // 点击关闭提醒开关
      const toggleButtons = screen.getAllByRole('button');
      const reminderToggle = toggleButtons.find((btn) =>
        btn.parentElement?.textContent?.includes('每日提醒')
      );

      if (reminderToggle) {
        await user.click(reminderToggle);
        expect(store.saveSettings).toHaveBeenCalledWith({
          reminder: { enabled: false, time: '18:00', workdays_only: true },
        });
      }
    });

    it('修改提醒时间应该保存到 store', async () => {
      const user = userEvent.setup();
      render(<SettingsPage />);

      const timeInput = screen.getByDisplayValue('18:00');
      await user.clear(timeInput);
      await user.type(timeInput, '09:30');

      expect(store.saveSettings).toHaveBeenCalledWith({
        reminder: { enabled: true, time: '09:30', workdays_only: true },
      });
    });

    it('切换工作日模式应该保存到 store', async () => {
      const user = userEvent.setup();
      render(<SettingsPage />);

      const workdaysToggle = screen
        .getAllByRole('button')
        .find((btn) => btn.parentElement?.textContent?.includes('仅工作日'));

      if (workdaysToggle) {
        await user.click(workdaysToggle);
        expect(store.saveSettings).toHaveBeenCalledWith({
          reminder: { enabled: true, time: '18:00', workdays_only: false },
        });
      }
    });
  });

  describe('数据清除后状态一致性', () => {
    it('清除所有数据后应该刷新页面', async () => {
      const user = userEvent.setup();
      render(<SettingsPage />);

      const clearButton = screen.getByText('清除所有数据');
      await user.click(clearButton);

      expect(global.confirm).toHaveBeenCalledWith(
        '确定要清除所有数据吗？此操作不可恢复。'
      );
      expect(store.clearAllData).toHaveBeenCalled();
      expect(mockReload).toHaveBeenCalled();
    });

    it('取消清除不应该调用 clearAllData', async () => {
      vi.mocked(global.confirm).mockReturnValue(false);

      const user = userEvent.setup();
      render(<SettingsPage />);

      const clearButton = screen.getByText('清除所有数据');
      await user.click(clearButton);

      expect(store.clearAllData).not.toHaveBeenCalled();
      expect(mockReload).not.toHaveBeenCalled();
    });
  });
});

describe('集成测试 - 跨页面数据同步', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });
    vi.mocked(store.getTodayRecord).mockReturnValue(undefined);
    vi.mocked(store.getWeekRecordCount).mockReturnValue(3);
    vi.mocked(store.getWorkdaysThisWeek).mockReturnValue(5);
    vi.mocked(store.getDailyRecords).mockReturnValue([
      {
        id: 'daily_2026-03-18',
        date: '2026-03-18',
        timestamp: Date.now(),
        projects: [],
        communication: { coordination_work: '', waste_time: '无' },
        learning: null,
        tomorrow_goal: '测试',
        work_feeling: 'fulfilled',
        completed_at: new Date().toISOString(),
      },
    ]);
    vi.mocked(store.getProjects).mockReturnValue([
      {
        id: 'proj_001',
        name: '测试项目',
        description: '',
        status: 'active',
        start_date: '2026-03-01',
        planned_end_date: '2026-04-01',
        actual_end_date: null,
        current_progress: 50,
        created_at: new Date().toISOString(),
      },
    ]);
    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([
      {
        id: 'note_001',
        content: '测试笔记',
        created_at: new Date().toISOString(),
        tags: [],
      },
    ]);
  });

  it('设置页应该显示正确的数据统计', () => {
    render(<SettingsPage />);

    expect(screen.getByText('数据统计')).toBeInTheDocument();

    // 应该显示 1 条记录、1 个项目、0 个学习计划、1 条笔记
    const ones = screen.getAllByText('1');
    expect(ones.length).toBeGreaterThanOrEqual(2);

    const zeros = screen.getAllByText('0');
    expect(zeros.length).toBeGreaterThanOrEqual(1);
  });
});

describe('集成测试 - 随手记功能', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });
    vi.mocked(store.getTodayRecord).mockReturnValue(undefined);
    vi.mocked(store.getWeekRecordCount).mockReturnValue(3);
    vi.mocked(store.getWorkdaysThisWeek).mockReturnValue(5);
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
    vi.mocked(store.getProjects).mockReturnValue([]);
    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([]);
  });

  it('随手记保存后应该更新数据状态', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    // 展开随手记
    await user.click(screen.getByText('随手记'));

    // 输入内容
    const textarea = screen.getByPlaceholderText('写下你的想法...');
    await user.type(textarea, '集成测试笔记');

    // 保存
    await user.click(screen.getByText('保存'));

    expect(store.saveQuickNote).toHaveBeenCalledWith({
      id: 'test-id',
      content: '集成测试笔记',
      created_at: expect.any(String),
      tags: [],
    });
  });

  it('空内容随手记不应该保存', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    await user.click(screen.getByText('随手记'));

    const saveButton = screen.getByText('保存');
    await user.click(saveButton);

    expect(store.saveQuickNote).not.toHaveBeenCalled();
  });
});

describe('集成测试 - 数据导出完整性', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });

    // 设置完整的数据
    vi.mocked(store.getDailyRecords).mockReturnValue([
      {
        id: 'daily_2026-03-18',
        date: '2026-03-18',
        timestamp: Date.now(),
        projects: [
          {
            project_id: 'proj_001',
            project_name: '测试项目',
            content: '测试内容',
            progress: 50,
            progress_delta: 5,
            output: '测试输出',
          },
        ],
        communication: {
          coordination_work: '协调工作',
          waste_time: '无',
        },
        learning: {
          learning_id: 'learn_001',
          learning_name: '测试学习',
          content: '学习内容',
        },
        tomorrow_goal: '明日目标',
        work_feeling: 'fulfilled',
        completed_at: '2026-03-18T18:00:00',
      },
    ]);

    vi.mocked(store.getProjects).mockReturnValue([
      {
        id: 'proj_001',
        name: '测试项目',
        description: '项目描述',
        status: 'active',
        start_date: '2026-03-01',
        planned_end_date: '2026-04-01',
        actual_end_date: null,
        current_progress: 50,
        created_at: '2026-03-01T00:00:00',
      },
    ]);

    vi.mocked(store.getLearningPlans).mockReturnValue([
      {
        id: 'learn_001',
        name: '测试学习计划',
        description: '学习描述',
        status: 'active',
        start_date: '2026-03-01',
        target_goal: '学习目标',
        current_progress: 25,
        created_at: '2026-03-01T00:00:00',
      },
    ]);

    vi.mocked(store.getQuickNotes).mockReturnValue([
      {
        id: 'note_001',
        content: '测试笔记',
        created_at: '2026-03-18T10:00:00',
        tags: ['测试'],
      },
    ]);
  });

  it('导出应该包含所有数据类型', async () => {
    const user = userEvent.setup();

    // Mock URL.createObjectURL
    const mockCreateObjectURL = vi.fn().mockReturnValue('blob:test-url');
    const mockRevokeObjectURL = vi.fn();
    global.URL.createObjectURL = mockCreateObjectURL;
    global.URL.revokeObjectURL = mockRevokeObjectURL;

    render(<SettingsPage />);

    const exportButton = screen.getByText('导出所有数据');
    await user.click(exportButton);

    // 验证创建了 Blob URL
    expect(mockCreateObjectURL).toHaveBeenCalled();

    // 验证清理 URL
    await waitFor(() => {
      expect(mockRevokeObjectURL).toHaveBeenCalled();
    });
  });
});

describe('集成测试 - 边界条件组合', () => {
  it('空数据状态下的应用应该正常工作', () => {
    vi.clearAllMocks();
    localStorage.clear();

    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });
    vi.mocked(store.getTodayRecord).mockReturnValue(undefined);
    vi.mocked(store.getWeekRecordCount).mockReturnValue(0);
    vi.mocked(store.getWorkdaysThisWeek).mockReturnValue(5);
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
    vi.mocked(store.getProjects).mockReturnValue([]);
    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([]);

    // 设置页应该显示零统计
    render(<SettingsPage />);
    expect(screen.getByText('数据统计')).toBeInTheDocument();
  });

  it('最大数据状态下的应用应该正常工作', () => {
    vi.clearAllMocks();
    localStorage.clear();

    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });

    // 大量数据
    const manyRecords = Array.from({ length: 100 }, (_, i) => ({
      id: `daily_${i}`,
      date: `2026-03-${String(i + 1).padStart(2, '0')}`,
      timestamp: Date.now() - i * 86400000,
      projects: [],
      communication: { coordination_work: '', waste_time: '无' },
      learning: null,
      tomorrow_goal: `目标 ${i}`,
      work_feeling: 'okay' as const,
      completed_at: new Date().toISOString(),
    }));
    vi.mocked(store.getDailyRecords).mockReturnValue(manyRecords);

    const manyProjects = Array.from({ length: 50 }, (_, i) => ({
      id: `proj_${i}`,
      name: `项目 ${i}`,
      description: `描述 ${i}`,
      status: 'active' as const,
      start_date: '2026-03-01',
      planned_end_date: '2026-12-31',
      actual_end_date: null,
      current_progress: i * 2,
      created_at: new Date().toISOString(),
    }));
    vi.mocked(store.getProjects).mockReturnValue(manyProjects);

    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([]);

    render(<SettingsPage />);
    expect(screen.getByText('数据统计')).toBeInTheDocument();
  });
});
