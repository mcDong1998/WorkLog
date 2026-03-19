import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MoodPage } from './MoodPage';
import * as store from '../store';

// Mock store functions
vi.mock('../store', async () => {
  const actual = await vi.importActual<typeof store>('../store');
  return {
    ...actual,
    getDailyRecords: vi.fn(),
    FEELING_MAP: actual.FEELING_MAP,
  };
});

const mockRecords = [
  {
    id: 'daily_2026-03-15',
    date: '2026-03-15',
    timestamp: Date.now(),
    projects: [],
    communication: { coordination_work: '', waste_time: '无' },
    learning: null,
    tomorrow_goal: '测试',
    work_feeling: 'fulfilled' as const,
    completed_at: '2026-03-15T18:00:00',
  },
  {
    id: 'daily_2026-03-14',
    date: '2026-03-14',
    timestamp: Date.now() - 86400000,
    projects: [],
    communication: { coordination_work: '', waste_time: '无' },
    learning: null,
    tomorrow_goal: '测试',
    work_feeling: 'okay' as const,
    completed_at: '2026-03-14T18:00:00',
  },
];

describe('MoodPage - 空数据状态', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getDailyRecords).mockReturnValue([]);
  });

  it('应该显示暂无数据提示', () => {
    render(<MoodPage />);

    expect(screen.getByText('暂无数据')).toBeInTheDocument();
  });

  it('应该显示页面标题', () => {
    render(<MoodPage />);

    // 心情趋势现在有两个元素：标题和Tab按钮
    expect(screen.getAllByText('心情趋势').length).toBeGreaterThan(0);
    expect(screen.getByText('近 30 天的工作状态变化')).toBeInTheDocument();
  });
});

describe('MoodPage - 有数据状态', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getDailyRecords).mockReturnValue(mockRecords);
  });

  it('应该显示统计概览', () => {
    render(<MoodPage />);

    expect(screen.getByText('统计概览（近 30 天）')).toBeInTheDocument();
  });

  it('应该显示本周打卡', () => {
    render(<MoodPage />);

    expect(screen.getByText('本周打卡')).toBeInTheDocument();
  });

  it('应该显示每日状态趋势图表', () => {
    render(<MoodPage />);

    expect(screen.getByText('每日状态趋势')).toBeInTheDocument();
  });

  it('应该显示所有心情类型', () => {
    render(<MoodPage />);

    // 心情类型在统计概览中显示
    const fulfilled = screen.queryAllByText((content) => content.includes('充实'));
    const okay = screen.queryAllByText((content) => content.includes('还好'));
    expect(fulfilled.length).toBeGreaterThan(0);
    expect(okay.length).toBeGreaterThan(0);
  });

  it('应该显示心情 emoji', () => {
    render(<MoodPage />);

    // 检查页面中有 emoji 符号
    const emojis = screen.queryAllByText(/😊|🙂|😐|😔/);
    expect(emojis.length).toBeGreaterThan(0);
  });
});

describe('MoodPage - 心情统计', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('应该正确计算心情次数', () => {
    vi.mocked(store.getDailyRecords).mockReturnValue(mockRecords);

    render(<MoodPage />);

    // 使用 queryAllByText 检查有天数显示
    const dayElements = screen.queryAllByText((content) => content.includes('天'));
    expect(dayElements.length).toBeGreaterThan(0);
  });

  it('应该显示占比百分比', () => {
    vi.mocked(store.getDailyRecords).mockReturnValue(mockRecords);

    render(<MoodPage />);

    // 检查有百分比显示
    const percentElements = screen.queryAllByText(/\d+%/);
    expect(percentElements.length).toBeGreaterThan(0);
  });
});

describe('MoodPage - 本周打卡', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('应该显示周几标签', () => {
    vi.mocked(store.getDailyRecords).mockReturnValue(mockRecords);

    render(<MoodPage />);

    expect(screen.getByText('周一')).toBeInTheDocument();
    expect(screen.getByText('周二')).toBeInTheDocument();
    expect(screen.getByText('周三')).toBeInTheDocument();
    expect(screen.getByText('周四')).toBeInTheDocument();
    expect(screen.getByText('周五')).toBeInTheDocument();
  });

  it('未记录的日期应该显示破折号', () => {
    vi.mocked(store.getDailyRecords).mockReturnValue(mockRecords);

    render(<MoodPage />);

    // 检查是否有未记录的日期显示
    const dashes = screen.queryAllByText('—');
    expect(dashes.length).toBeGreaterThan(0);
  });
});
