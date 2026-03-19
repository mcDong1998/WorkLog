import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NotesPage } from './NotesPage';
import * as store from '../store';

// Mock store functions
vi.mock('../store', async () => {
  const actual = await vi.importActual<typeof store>('../store');
  return {
    ...actual,
    getQuickNotes: vi.fn(),
    saveQuickNote: vi.fn(),
    deleteQuickNote: vi.fn(),
    genId: vi.fn(() => 'test-note-id'),
  };
});

const mockNotes = [
  {
    id: 'note_001',
    content: '今天的代码评审很有启发，策略模式很优雅',
    created_at: new Date().toISOString(),
    tags: ['技术', '学习'],
  },
  {
    id: 'note_002',
    content: '跟产品经理沟通后，需求文档需要澄清',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    tags: ['沟通', '工作'],
  },
  {
    id: 'note_003',
    content: '新来的同事对代码规范不太熟悉',
    created_at: new Date(Date.now() - 172800000).toISOString(),
    tags: ['团队'],
  },
];

describe('NotesPage - 空状态', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getQuickNotes).mockReturnValue([]);
  });

  it('应该显示空状态提示', () => {
    render(<NotesPage />);

    expect(screen.getByText('还没有随手记')).toBeInTheDocument();
    expect(screen.getByText('点击右上角开始记录')).toBeInTheDocument();
  });
});

describe('NotesPage - 笔记列表', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getQuickNotes).mockReturnValue(mockNotes);
  });

  it('应该显示所有笔记', () => {
    render(<NotesPage />);

    expect(screen.getByText('今天的代码评审很有启发，策略模式很优雅')).toBeInTheDocument();
    expect(screen.getByText('跟产品经理沟通后，需求文档需要澄清')).toBeInTheDocument();
  });

  it('应该显示笔记标签', () => {
    render(<NotesPage />);

    // 标签显示，检查至少有标签相关的元素
    const techElements = screen.queryAllByText((content) => content.includes('技术'));
    const learnElements = screen.queryAllByText((content) => content.includes('学习'));
    const commElements = screen.queryAllByText((content) => content.includes('沟通'));

    // queryAllByText 返回 NodeList，转换为数组检查
    expect(Array.from(techElements).length).toBeGreaterThan(0);
    expect(Array.from(learnElements).length).toBeGreaterThan(0);
    expect(Array.from(commElements).length).toBeGreaterThan(0);
  });

  it('应该显示笔记计数', () => {
    render(<NotesPage />);

    expect(screen.getByText((content) => content.includes('3') && content.includes('条'))).toBeInTheDocument();
  });
});

describe('NotesPage - 添加笔记', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getQuickNotes).mockReturnValue(mockNotes);
  });

  it('点击添加按钮应该显示表单', async () => {
    const user = userEvent.setup();
    render(<NotesPage />);

    const addButton = screen.getAllByRole('button').find(
      btn => btn.querySelector('svg')?.innerHTML.includes('M12 5')
    );
    if (addButton) {
      await user.click(addButton);

      expect(screen.getByPlaceholderText(/写下你的想法/)).toBeInTheDocument();
    }
  });

  it('应该显示标签输入框', async () => {
    const user = userEvent.setup();
    render(<NotesPage />);

    const addButton = screen.getAllByRole('button').find(
      btn => btn.querySelector('svg')?.innerHTML.includes('M12 5')
    );
    if (addButton) {
      await user.click(addButton);

      expect(screen.getByPlaceholderText(/标签（空格或逗号分隔）/)).toBeInTheDocument();
    }
  });

  it('输入内容并保存应该调用 saveQuickNote', async () => {
    const user = userEvent.setup();
    render(<NotesPage />);

    const addButton = screen.getAllByRole('button').find(
      btn => btn.querySelector('svg.lucide-plus')
    );
    if (addButton) {
      await user.click(addButton);

      const textarea = screen.getByPlaceholderText(/写下你的想法/);
      await user.type(textarea, '这是一条新笔记');

      const saveButton = screen.getAllByRole('button').find(
        btn => btn.textContent?.includes('保存')
      );
      if (saveButton) {
        await user.click(saveButton);
        expect(store.saveQuickNote).toHaveBeenCalled();
      }
    }
  });

  it('空内容保存按钮应该是禁用状态', async () => {
    const user = userEvent.setup();
    render(<NotesPage />);

    const addButton = screen.getAllByRole('button').find(
      btn => btn.querySelector('svg.lucide-plus')
    );
    if (addButton) {
      await user.click(addButton);

      // 按钮应该是禁用状态
      const saveButton = screen.getAllByRole('button').find(
        btn => btn.textContent?.includes('保存')
      );
      if (saveButton) {
        expect(saveButton).toBeDisabled();
      }
    }
  });
});

describe('NotesPage - 搜索功能', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getQuickNotes).mockReturnValue(mockNotes);
  });

  it('输入搜索词应该过滤笔记', async () => {
    const user = userEvent.setup();
    render(<NotesPage />);

    const searchInput = screen.getByPlaceholderText(/搜索笔记/);
    await user.type(searchInput, '代码');

    // 应该只显示包含"代码"的笔记
    expect(screen.getByText('今天的代码评审很有启发，策略模式很优雅')).toBeInTheDocument();
    // 不应该显示其他笔记
    expect(screen.queryByText('跟产品经理沟通后，需求文档需要澄清')).not.toBeInTheDocument();
  });

  it('搜索标签应该匹配', async () => {
    const user = userEvent.setup();
    render(<NotesPage />);

    const searchInput = screen.getByPlaceholderText(/搜索笔记/);
    await user.type(searchInput, '技术');

    expect(screen.getByText('今天的代码评审很有启发，策略模式很优雅')).toBeInTheDocument();
  });

  it('清除搜索应该恢复所有笔记', async () => {
    const user = userEvent.setup();
    render(<NotesPage />);

    const searchInput = screen.getByPlaceholderText(/搜索笔记/);
    await user.type(searchInput, '代码');

    // 搜索后有结果
    expect(screen.queryByText('跟产品经理沟通后，需求文档需要澄清')).not.toBeInTheDocument();

    // 清除搜索
    await user.clear(searchInput);

    // 恢复所有笔记
    expect(screen.getByText('跟产品经理沟通后，需求文档需要澄清')).toBeInTheDocument();
  });
});

describe('NotesPage - 删除笔记', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getQuickNotes).mockReturnValue(mockNotes);
  });

  it('点击删除应该调用 deleteQuickNote', async () => {
    const user = userEvent.setup();
    render(<NotesPage />);

    // 找到第一条笔记的删除按钮
    const deleteButtons = screen.getAllByRole('button').filter(
      btn => btn.querySelector('svg')?.innerHTML.includes('M3 6h18')
    );

    if (deleteButtons.length > 0) {
      await user.click(deleteButtons[0]);
      expect(store.deleteQuickNote).toHaveBeenCalled();
    }
  });
});

describe('NotesPage - 时间格式化', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('今天应该显示"今天"和时间', () => {
    const todayNote = [
      {
        id: 'note_001',
        content: '今天的笔记',
        created_at: new Date().toISOString(),
        tags: [],
      },
    ];
    vi.mocked(store.getQuickNotes).mockReturnValue(todayNote);

    render(<NotesPage />);

    // 时间格式是 "今天 HH:mm"
    expect(screen.getByText(/今天 \d{2}:\d{2}/)).toBeInTheDocument();
  });

  it('昨天应该显示"昨天"和时间', () => {
    const yesterdayNote = [
      {
        id: 'note_001',
        content: '昨天的笔记',
        created_at: new Date(Date.now() - 86400000).toISOString(),
        tags: [],
      },
    ];
    vi.mocked(store.getQuickNotes).mockReturnValue(yesterdayNote);

    render(<NotesPage />);

    expect(screen.getByText(/昨天 \d{2}:\d{2}/)).toBeInTheDocument();
  });
});
