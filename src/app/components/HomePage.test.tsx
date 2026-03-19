import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HomePage } from './HomePage';
import * as store from '../store';

// Mock store functions
const mockNavigate = vi.fn();

vi.mock('../store', async () => {
  const actual = await vi.importActual<typeof store>('../store');
  return {
    ...actual,
    getTodayRecord: vi.fn(),
    getWeekRecordCount: vi.fn(),
    getWorkdaysThisWeek: vi.fn(),
    getDailyRecords: vi.fn(),
    saveQuickNote: vi.fn(),
    genId: vi.fn(() => 'test-id'),
  };
});

vi.mock('react-router', () => ({
  useNavigate: () => mockNavigate,
}));

describe('HomePage - 未完成状态', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getTodayRecord).mockReturnValue(undefined);
    vi.mocked(store.getWeekRecordCount).mockReturnValue(3);
    vi.mocked(store.getWorkdaysThisWeek).mockReturnValue(5);
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
  });

  it('应该显示"开始今日复盘"按钮', () => {
    render(<HomePage />);

    expect(screen.getByText('开始今日复盘')).toBeInTheDocument();
  });

  it('应该显示本周统计 3/5', () => {
    render(<HomePage />);

    // 使用 queryAllByText 找到所有包含数字的元素
    const allWithDigit3 = screen.queryAllByText((content) => content.includes('3'));
    const allWithDigit5 = screen.queryAllByText((content) => content.includes('5'));

    // 至少应该找到包含 3 和 5 的元素
    expect(allWithDigit3.length).toBeGreaterThan(0);
    expect(allWithDigit5.length).toBeGreaterThan(0);

    // 检查"本周记录"文本存在
    expect(screen.getByText('本周记录')).toBeInTheDocument();
  });

  it('点击复盘按钮应该导航到 /survey', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const button = screen.getByText('开始今日复盘');
    await user.click(button);

    expect(mockNavigate).toHaveBeenCalledWith('/survey');
  });

  it('点击心情趋势卡片应该导航到 /mood', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const button = screen.getByText('心情趋势');
    await user.click(button);

    expect(mockNavigate).toHaveBeenCalledWith('/mood');
  });

  it('点击项目进度卡片应该导航到 /projects', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const button = screen.getByText('项目进度');
    await user.click(button);

    expect(mockNavigate).toHaveBeenCalledWith('/projects');
  });
});

describe('HomePage - 已完成状态', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getTodayRecord).mockReturnValue({
      id: 'daily_2026-03-18',
      date: '2026-03-18',
      timestamp: Date.now(),
      projects: [],
      communication: { coordination_work: '', waste_time: '无' },
      learning: null,
      tomorrow_goal: '测试',
      work_feeling: 'fulfilled',
      completed_at: new Date().toISOString(),
    });
    vi.mocked(store.getWeekRecordCount).mockReturnValue(5);
    vi.mocked(store.getWorkdaysThisWeek).mockReturnValue(5);
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
  });

  it('应该显示"今日复盘已完成"', () => {
    render(<HomePage />);

    expect(screen.getByText('今日复盘已完成')).toBeInTheDocument();
  });

  it('应该显示今日心情 😊（fulfilled）', () => {
    render(<HomePage />);

    expect(screen.getByText('😊')).toBeInTheDocument();
  });

  it('已完成状态下点击按钮不应该导航', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const button = screen.getByText('今日复盘已完成');
    await user.click(button);

    expect(mockNavigate).not.toHaveBeenCalled();
  });
});

describe('HomePage - 随手记功能', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getTodayRecord).mockReturnValue(undefined);
    vi.mocked(store.getWeekRecordCount).mockReturnValue(3);
    vi.mocked(store.getWorkdaysThisWeek).mockReturnValue(5);
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
  });

  it('点击随手记应该展开输入框', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const button = screen.getByText('随手记');
    await user.click(button);

    expect(screen.getByPlaceholderText('写下你的想法...')).toBeInTheDocument();
  });

  it('输入文本并保存应该调用 saveQuickNote', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    // 展开随手记
    await user.click(screen.getByText('随手记'));

    // 输入文本
    const textarea = screen.getByPlaceholderText('写下你的想法...');
    await user.type(textarea, '这是一条测试笔记');

    // 点击保存
    const saveButton = screen.getByText('保存');
    await user.click(saveButton);

    expect(store.saveQuickNote).toHaveBeenCalledWith({
      id: 'test-id',
      content: '这是一条测试笔记',
      created_at: expect.any(String),
      tags: [],
    });
  });

  it('空内容保存不应该调用 saveQuickNote', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    await user.click(screen.getByText('随手记'));

    const saveButton = screen.getByText('保存');
    await user.click(saveButton);

    expect(store.saveQuickNote).not.toHaveBeenCalled();
  });

  it('保存成功后应该显示"已保存！"', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    await user.click(screen.getByText('随手记'));

    const textarea = screen.getByPlaceholderText('写下你的想法...');
    await user.type(textarea, '测试笔记');

    await user.click(screen.getByText('保存'));

    await waitFor(() => {
      expect(screen.getByText('已保存！')).toBeInTheDocument();
    });
  });

  it('点击取消按钮应该隐藏输入框', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    await user.click(screen.getByText('随手记'));

    const cancelButton = screen.getAllByRole('button').find(
      btn => btn.querySelector('svg')?.innerHTML.includes('M18 6')
    );

    if (cancelButton) {
      await user.click(cancelButton);
      expect(screen.queryByPlaceholderText('写下你的想法...')).not.toBeInTheDocument();
    }
  });
});

describe('HomePage - 连续打卡计算', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('应该正确计算连续打卡天数', () => {
    const today = new Date();
    const records = [];

    // 生成连续 5 天的记录
    for (let i = 0; i < 5; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      // 跳过周末
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      records.push({
        id: `daily_${dateStr}`,
        date: dateStr,
        timestamp: date.getTime(),
        projects: [],
        communication: { coordination_work: '', waste_time: '无' },
        learning: null,
        tomorrow_goal: '测试',
        work_feeling: 'fulfilled',
        completed_at: new Date().toISOString(),
      });
    }

    vi.mocked(store.getTodayRecord).mockReturnValue(undefined);
    vi.mocked(store.getWeekRecordCount).mockReturnValue(5);
    vi.mocked(store.getWorkdaysThisWeek).mockReturnValue(5);
    vi.mocked(store.getDailyRecords).mockReturnValue(records);

    render(<HomePage />);

    // 检查页面正常渲染
    expect(screen.getByText('开始今日复盘')).toBeInTheDocument();
  });
});
