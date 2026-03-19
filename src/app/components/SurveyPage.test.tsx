import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SurveyPage } from './SurveyPage';
import * as store from '../store';

// Mock store functions
const mockNavigate = vi.fn();

vi.mock('../store', async () => {
  const actual = await vi.importActual<typeof store>('../store');
  return {
    ...actual,
    getProjects: vi.fn(),
    getLearningPlans: vi.fn(),
    saveDailyRecord: vi.fn(),
    genId: vi.fn(() => 'test-id'),
    addProject: vi.fn(),
    FEELING_MAP: actual.FEELING_MAP,
  };
});

vi.mock('react-router', () => ({
  useNavigate: () => mockNavigate,
}));

const mockProjects = [
  {
    id: 'proj_001',
    name: '用户管理系统',
    description: '企业级用户管理后台',
    status: 'active' as const,
    start_date: '2026-03-01',
    planned_end_date: '2026-04-15',
    actual_end_date: null,
    current_progress: 65,
    created_at: '2026-03-01T00:00:00',
  },
  {
    id: 'proj_002',
    name: '移动端重构',
    description: 'App 前端技术栈升级',
    status: 'active' as const,
    start_date: '2026-03-10',
    planned_end_date: '2026-05-01',
    actual_end_date: null,
    current_progress: 30,
    created_at: '2026-03-10T00:00:00',
  },
];

const mockLearningPlans = [
  {
    id: 'learn_001',
    name: 'Rust 系统编程',
    description: '学习 Rust 语言',
    status: 'active' as const,
    start_date: '2026-03-01',
    target_goal: '完成 Rust Book',
    current_progress: 40,
    created_at: '2026-03-01T00:00:00',
    tasks: [],
  },
];

describe('SurveyPage - 步骤1：项目选择', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getProjects).mockReturnValue(mockProjects);
    vi.mocked(store.getLearningPlans).mockReturnValue(mockLearningPlans);
  });

  it('应该显示步骤标题和进度', () => {
    render(<SurveyPage />);

    expect(screen.getByText('项目工作记录')).toBeInTheDocument();
    expect(screen.getByText('步骤 1/4')).toBeInTheDocument();
  });

  it('应该显示所有活跃项目', () => {
    render(<SurveyPage />);

    expect(screen.getByText('用户管理系统')).toBeInTheDocument();
    expect(screen.getByText('移动端重构')).toBeInTheDocument();
  });

  it('应该显示项目进度百分比', () => {
    render(<SurveyPage />);

    expect(screen.getByText('65%')).toBeInTheDocument();
    expect(screen.getByText('30%')).toBeInTheDocument();
  });

  it('点击项目应该选中', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    const projectButton = screen.getByText('用户管理系统').closest('button');
    if (projectButton) {
      await user.click(projectButton);

      // 检查是否出现选中状态（通过 checkmark 图标）
      expect(projectButton.querySelector('.bg-\\[\\#2d6a4f\\]')).toBeInTheDocument();
    }
  });

  it('再次点击应该取消选中', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    const projectButton = screen.getByText('用户管理系统').closest('button');
    if (projectButton) {
      await user.click(projectButton);
      await user.click(projectButton);

      // 取消选中后不应该有选中样式
      expect(projectButton.querySelector('.bg-\\[\\#2d6a4f\\]')).not.toBeInTheDocument();
    }
  });

  it('点击"添加新项目"应该显示输入框', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    const addButton = screen.getByText('添加新项目');
    await user.click(addButton);

    expect(screen.getByPlaceholderText('输入项目名称')).toBeInTheDocument();
  });

  it('输入项目名称并确认应该调用 addProject', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    await user.click(screen.getByText('添加新项目'));

    const input = screen.getByPlaceholderText('输入项目名称');
    await user.type(input, '新项目');

    const confirmButton = screen.getAllByRole('button').find(
      btn => btn.querySelector('svg')?.innerHTML.includes('M20 6')
    );

    if (confirmButton) {
      await user.click(confirmButton);
      expect(store.addProject).toHaveBeenCalled();
    }
  });
});

describe('SurveyPage - 步骤1b：项目详情', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getProjects).mockReturnValue(mockProjects);
    vi.mocked(store.getLearningPlans).mockReturnValue(mockLearningPlans);
  });

  it('选择项目后点下一步应该进入项目详情', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    // 选择项目
    const projectButton = screen.getByText('用户管理系统').closest('button');
    if (projectButton) {
      await user.click(projectButton);
    }

    // 点击下一步
    const nextButton = screen.getByText(/已选.*个项目，继续/);
    await user.click(nextButton);

    // 应该显示项目详情标题
    await waitFor(() => {
      expect(screen.getByText('用户管理系统')).toBeInTheDocument();
    });
  });

  it('应该显示项目详情表单', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    const projectButton = screen.getByText('用户管理系统').closest('button');
    if (projectButton) {
      await user.click(projectButton);
    }

    await user.click(screen.getByText(/已选.*个项目，继续/));

    await waitFor(() => {
      expect(screen.getByText('做了哪些内容？')).toBeInTheDocument();
      expect(screen.getByText('当前进度')).toBeInTheDocument();
      expect(screen.getByText('实际产出')).toBeInTheDocument();
    });
  });

  it('可以输入项目内容', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    const projectButton = screen.getByText('用户管理系统').closest('button');
    if (projectButton) {
      await user.click(projectButton);
    }

    await user.click(screen.getByText(/已选.*个项目，继续/));

    await waitFor(async () => {
      const textarea = screen.queryAllByPlaceholderText(/描述今天在这个项目上做的工作/)[0];
      if (textarea) {
        await user.type(textarea, '完成了用户模块开发');
        expect(textarea).toHaveValue('完成了用户模块开发');
      }
    });
  });
});

describe('SurveyPage - 步骤2：协调沟通', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getProjects).mockReturnValue(mockProjects);
    vi.mocked(store.getLearningPlans).mockReturnValue(mockLearningPlans);
  });

  it('应该显示协调沟通表单', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    // 跳过项目选择
    const nextButton = screen.getByText('跳过，直接继续');
    await user.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('记录今天的非项目沟通工作')).toBeInTheDocument();
    });
  });

  it('应该显示浪费时间选项', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    await user.click(screen.getByText('跳过，直接继续'));

    await waitFor(() => {
      expect(screen.getByText('无')).toBeInTheDocument();
      expect(screen.getByText('0-30分钟')).toBeInTheDocument();
      expect(screen.getByText('30-60分钟')).toBeInTheDocument();
    });
  });

  it('点击浪费时间选项应该选中', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    await user.click(screen.getByText('跳过，直接继续'));

    await waitFor(async () => {
      const option = screen.getByText('0-30分钟');
      await user.click(option);

      // 检查选中状态（通过样式类）
      expect(option.closest('button')).toHaveClass('border-[#2d6a4f]');
    });
  });
});

describe('SurveyPage - 步骤3：学习记录', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getProjects).mockReturnValue(mockProjects);
    vi.mocked(store.getLearningPlans).mockReturnValue(mockLearningPlans);
  });

  it('应该显示学习项目列表', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    // 跳到步骤3
    await user.click(screen.getByText('跳过，直接继续'));
    await user.click(screen.getByText('下一步'));

    await waitFor(() => {
      expect(screen.getByText('今天在哪个长线项目中有了学习进展？')).toBeInTheDocument();
      expect(screen.getByText('Rust 系统编程')).toBeInTheDocument();
    });
  });

  it('勾选"今日无学习记录"应该清空选择', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    await user.click(screen.getByText('跳过，直接继续'));
    await user.click(screen.getByText('下一步'));

    await waitFor(async () => {
      // 先选择一个学习项目
      await user.click(screen.getByText('Rust 系统编程'));

      // 再勾选"今日无学习记录"
      await user.click(screen.getByText('今日无学习记录'));

      // 输入框应该消失
      expect(screen.queryByPlaceholderText(/今天学了什么/)).not.toBeInTheDocument();
    });
  });
});

describe('SurveyPage - 步骤4：工作感受', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getProjects).mockReturnValue(mockProjects);
    vi.mocked(store.getLearningPlans).mockReturnValue(mockLearningPlans);
  });

  it('应该显示4种感受选项', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    // 跳过项目选择 -> 步骤2
    await user.click(screen.getByText('跳过，直接继续'));
    // 步骤2 -> 步骤3
    await user.click(screen.getAllByText('下一步')[0]);
    // 步骤3 -> 步骤4
    await user.click(screen.getAllByText('下一步')[0]);

    await waitFor(() => {
      expect(screen.getByText('充实')).toBeInTheDocument();
      expect(screen.getByText('还好')).toBeInTheDocument();
      expect(screen.getByText('一般')).toBeInTheDocument();
      expect(screen.getByText('欠佳')).toBeInTheDocument();
    });
  });

  it('选择感受后提交按钮应该可用', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    await user.click(screen.getByText('跳过，直接继续'));
    await user.click(screen.getAllByText('下一步')[0]);
    await user.click(screen.getAllByText('下一步')[0]);

    await waitFor(async () => {
      // 提交按钮使用函数匹配器查找
      const submitButton = screen.getByText((content) =>
        content.includes('提交今日复盘')
      );
      expect(submitButton).toBeDisabled();

      // 选择感受
      await user.click(screen.getByText('充实'));

      // 按钮应该变为可用
      expect(submitButton).not.toBeDisabled();
    });
  });
});

describe('SurveyPage - 提交流程', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getProjects).mockReturnValue(mockProjects);
    vi.mocked(store.getLearningPlans).mockReturnValue(mockLearningPlans);
  });

  it('点击提交应该调用 saveDailyRecord', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    // 快速跳到步骤4
    await user.click(screen.getByText('跳过，直接继续'));
    await user.click(screen.getAllByText('下一步')[0]);
    await user.click(screen.getAllByText('下一步')[0]);

    await waitFor(async () => {
      await user.click(screen.getByText('充实'));

      const submitButton = screen.getByText((content) =>
        content.includes('提交今日复盘')
      );
      await user.click(submitButton);

      expect(store.saveDailyRecord).toHaveBeenCalled();
    });
  });

  it('提交成功后应该导航回首页', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    await user.click(screen.getByText('跳过，直接继续'));
    await user.click(screen.getAllByText('下一步')[0]);
    await user.click(screen.getAllByText('下一步')[0]);

    await waitFor(async () => {
      await user.click(screen.getByText('充实'));

      const submitButton = screen.getByText((content) =>
        content.includes('提交今日复盘')
      );
      await user.click(submitButton);

      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });
});

describe('SurveyPage - 导航功能', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(store.getProjects).mockReturnValue(mockProjects);
    vi.mocked(store.getLearningPlans).mockReturnValue(mockLearningPlans);
  });

  it('步骤1点击返回应该导航回首页', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    const backButton = screen.getAllByRole('button')[0]; // 第一个按钮是返回按钮
    await user.click(backButton);

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('步骤2点击返回应该回到步骤1', async () => {
    const user = userEvent.setup();
    render(<SurveyPage />);

    await user.click(screen.getByText('跳过，直接继续'));

    const backButton = screen.getAllByRole('button')[0];
    await user.click(backButton);

    await waitFor(() => {
      expect(screen.getByText('项目工作记录')).toBeInTheDocument();
    });
  });
});
