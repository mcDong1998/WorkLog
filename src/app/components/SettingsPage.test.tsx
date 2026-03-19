import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SettingsPage } from './SettingsPage';
import * as store from '../store';

// Mock store functions
vi.mock('../store', async () => {
  const actual = await vi.importActual<typeof store>('../store');
  return {
    ...actual,
    getSettings: vi.fn(),
    saveSettings: vi.fn(),
    getDailyRecords: vi.fn(),
    getProjects: vi.fn(),
    getLearningPlans: vi.fn(),
    getQuickNotes: vi.fn(),
    clearAllData: vi.fn(),
  };
});

// Mock URL methods
const mockBlobUrl = 'blob:test-url';
let createObjectURLOutsideMock = vi.fn();
let revokeObjectURLOutsideMock = vi.fn();

beforeEach(() => {
  // Setup URL mocks before each test
  createObjectURLOutsideMock = vi.fn().mockReturnValue(mockBlobUrl);
  revokeObjectURLOutsideMock = vi.fn();

  Object.defineProperty(global.URL, 'createObjectURL', {
    value: createObjectURLOutsideMock,
    writable: true,
  });
  Object.defineProperty(global.URL, 'revokeObjectURL', {
    value: revokeObjectURLOutsideMock,
    writable: true,
  });
});

// Clean up timers
afterEach(() => {
  vi.useRealTimers();
});

// Mock window.location.reload
const mockReload = vi.fn();
Object.defineProperty(window, 'location', {
  value: { reload: mockReload },
  writable: true,
});

// Mock confirm
const mockConfirm = vi.fn(() => true);
global.confirm = mockConfirm;

describe('SettingsPage - 渲染基础', () => {
  const defaultSetup = () => {
    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
    vi.mocked(store.getProjects).mockReturnValue([]);
    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([]);
  };

  beforeEach(() => {
    vi.clearAllMocks();
    defaultSetup();
  });

  it('应该渲染设置页面标题', () => {
    render(<SettingsPage />);

    expect(screen.getByText('设置')).toBeInTheDocument();
    expect(screen.getByText('管理偏好和数据')).toBeInTheDocument();
  });

  it('应该显示每日提醒设置区域', () => {
    render(<SettingsPage />);

    expect(screen.getByText('每日提醒')).toBeInTheDocument();
    expect(screen.getByText('工作日定时提醒复盘')).toBeInTheDocument();
  });

  it('应该显示数据统计区域', () => {
    render(<SettingsPage />);

    expect(screen.getByText('数据统计')).toBeInTheDocument();
  });

  it('应该显示数据导出区域', () => {
    render(<SettingsPage />);

    expect(screen.getByText('数据导出')).toBeInTheDocument();
    expect(screen.getByText('导出全部数据为 JSON 文件')).toBeInTheDocument();
  });

  it('应该显示数据隐私信息', () => {
    render(<SettingsPage />);

    expect(screen.getByText('数据隐私')).toBeInTheDocument();
    expect(
      screen.getByText('所有数据仅存储在本设备，不上传云端')
    ).toBeInTheDocument();
  });

  it('应该显示危险操作区域', () => {
    render(<SettingsPage />);

    expect(screen.getByText('危险操作')).toBeInTheDocument();
    expect(screen.getByText('清除所有数据')).toBeInTheDocument();
  });

  it('应该显示应用版本信息', () => {
    render(<SettingsPage />);

    expect(screen.getByText('🌿 Happy Worker')).toBeInTheDocument();
    expect(screen.getByText('v1.0.0 · 数据本地存储')).toBeInTheDocument();
  });
});

describe('SettingsPage - 数据统计', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });
  });

  it('应该显示正确的统计数据（有数据）', () => {
    vi.mocked(store.getDailyRecords).mockReturnValue([
      { id: '1', date: '2026-03-18', timestamp: Date.now() },
    ] as any);
    vi.mocked(store.getProjects).mockReturnValue([
      { id: '1', name: '项目1' },
    ] as any);
    vi.mocked(store.getLearningPlans).mockReturnValue([
      { id: '1', name: '学习1' },
    ] as any);
    vi.mocked(store.getQuickNotes).mockReturnValue([
      { id: '1', content: '笔记1' },
    ] as any);

    render(<SettingsPage />);

    expect(screen.getByText('日记录')).toBeInTheDocument();
    expect(screen.getByText('项目')).toBeInTheDocument();
    expect(screen.getByText('学习计划')).toBeInTheDocument();
    expect(screen.getByText('随手记')).toBeInTheDocument();

    // Check that numbers are displayed
    const ones = screen.queryAllByText('1');
    expect(ones.length).toBeGreaterThan(0);
  });

  it('应该显示零统计（无数据）', () => {
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
    vi.mocked(store.getProjects).mockReturnValue([]);
    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([]);

    render(<SettingsPage />);

    const zeros = screen.queryAllByText('0');
    expect(zeros.length).toBeGreaterThanOrEqual(4);
  });
});

describe('SettingsPage - 提醒设置', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
    vi.mocked(store.getProjects).mockReturnValue([]);
    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([]);
  });

  it('应该显示提醒开关（开启状态）', () => {
    render(<SettingsPage />);

    const toggleButton = screen
      .getAllByRole('button')
      .find((btn) => btn.className.includes('bg-[#2d6a4f]'));

    expect(toggleButton).toBeDefined();
  });

  it('应该显示提醒开关（关闭状态）', () => {
    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: false, time: '18:00', workdays_only: true },
    });

    render(<SettingsPage />);

    const toggleButton = screen
      .getAllByRole('button')
      .find((btn) => btn.className.includes('bg-gray-200'));

    expect(toggleButton).toBeDefined();
  });

  it('点击提醒开关应该切换状态', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const toggleButtons = screen.getAllByRole('button');
    const mainToggle = toggleButtons.find((btn) =>
      btn.parentElement?.textContent?.includes('每日提醒')
    );

    if (mainToggle) {
      await user.click(mainToggle);
      expect(store.saveSettings).toHaveBeenCalledWith({
        reminder: { enabled: false, time: '18:00', workdays_only: true },
      });
    }
  });

  it('开启提醒时应该显示时间和工作日选项', () => {
    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });

    render(<SettingsPage />);

    expect(screen.getByText('提醒时间')).toBeInTheDocument();
    expect(screen.getByText('仅工作日')).toBeInTheDocument();
  });

  it('关闭提醒时不应该显示时间和工作日选项', () => {
    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: false, time: '18:00', workdays_only: true },
    });

    render(<SettingsPage />);

    expect(screen.queryByText('提醒时间')).not.toBeInTheDocument();
    expect(screen.queryByText('仅工作日')).not.toBeInTheDocument();
  });

  it('修改提醒时间应该保存设置', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const timeInput = screen.getByDisplayValue('18:00');
    await user.clear(timeInput);
    await user.type(timeInput, '09:00');

    expect(store.saveSettings).toHaveBeenCalledWith({
      reminder: { enabled: true, time: '09:00', workdays_only: true },
    });
  });

  it('切换仅工作日模式应该保存设置', async () => {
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

describe('SettingsPage - 数据导出', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });
    vi.mocked(store.getDailyRecords).mockReturnValue([
      { id: '1', date: '2026-03-18', timestamp: Date.now() },
    ] as any);
    vi.mocked(store.getProjects).mockReturnValue([]);
    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([]);
  });

  it('点击导出按钮应该触发 Blob 创建', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const exportButton = screen.getByText('导出所有数据');
    await user.click(exportButton);

    // Verify that URL.createObjectURL was called (for creating download link)
    expect(createObjectURLOutsideMock).toHaveBeenCalled();
  });

  it('导出后应该显示成功提示', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const exportButton = screen.getByText('导出所有数据');
    await user.click(exportButton);

    await waitFor(() => {
      expect(screen.getByText('✓ 已成功导出')).toBeInTheDocument();
    });
  });

  it('导出成功提示应该存在', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const exportButton = screen.getByText('导出所有数据');
    await user.click(exportButton);

    await waitFor(() => {
      expect(screen.getByText('✓ 已成功导出')).toBeInTheDocument();
    });

    // Verify URL.revokeObjectURL was called for cleanup
    expect(revokeObjectURLOutsideMock).toHaveBeenCalled();
  });
});

describe('SettingsPage - 数据清除', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
    vi.mocked(store.getProjects).mockReturnValue([]);
    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([]);
    mockConfirm.mockReturnValue(true);
  });

  it('点击清除按钮应该显示确认对话框', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const clearButton = screen.getByText('清除所有数据');
    await user.click(clearButton);

    expect(mockConfirm).toHaveBeenCalledWith(
      '确定要清除所有数据吗？此操作不可恢复。'
    );
  });

  it('确认清除后应该调用 clearAllData 并刷新页面', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const clearButton = screen.getByText('清除所有数据');
    await user.click(clearButton);

    expect(store.clearAllData).toHaveBeenCalled();
    expect(mockReload).toHaveBeenCalled();
  });

  it('取消清除不应该调用 clearAllData', async () => {
    mockConfirm.mockReturnValue(false);

    const user = userEvent.setup();
    render(<SettingsPage />);

    const clearButton = screen.getByText('清除所有数据');
    await user.click(clearButton);

    expect(store.clearAllData).not.toHaveBeenCalled();
    expect(mockReload).not.toHaveBeenCalled();
  });
});

describe('SettingsPage - 边界条件', () => {
  it('导出空数据时应该正常工作', async () => {
    vi.clearAllMocks();
    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
    vi.mocked(store.getProjects).mockReturnValue([]);
    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([]);

    const user = userEvent.setup();
    render(<SettingsPage />);

    const exportButton = screen.getByText('导出所有数据');
    await user.click(exportButton);

    expect(createObjectURLOutsideMock).toHaveBeenCalled();
  });

  it('统计数据为0时应该正确显示', () => {
    vi.clearAllMocks();
    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
    vi.mocked(store.getProjects).mockReturnValue([]);
    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([]);

    render(<SettingsPage />);

    const zeros = screen.queryAllByText('0');
    expect(zeros.length).toBeGreaterThanOrEqual(4);
  });

  it('导出后应该清除 URL 对象', async () => {
    vi.clearAllMocks();
    vi.mocked(store.getSettings).mockReturnValue({
      reminder: { enabled: true, time: '18:00', workdays_only: true },
    });
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
    vi.mocked(store.getProjects).mockReturnValue([]);
    vi.mocked(store.getLearningPlans).mockReturnValue([]);
    vi.mocked(store.getQuickNotes).mockReturnValue([]);

    const user = userEvent.setup();
    render(<SettingsPage />);

    const exportButton = screen.getByText('导出所有数据');
    await user.click(exportButton);

    await waitFor(() => {
      expect(revokeObjectURLOutsideMock).toHaveBeenCalled();
    });
  });
});
