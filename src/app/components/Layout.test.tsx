import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Layout } from './Layout';
import { Outlet, useNavigate, useLocation } from 'react-router';

// Mock react-router
const mockNavigate = vi.fn();

// Create a fresh mock for each test
const mockUseLocation = vi.fn();

vi.mock('react-router', () => ({
  Outlet: vi.fn(),
  useNavigate: () => mockNavigate,
  useLocation: () => mockUseLocation(),
}));

// Mock Outlet to render children
vi.mocked(Outlet).mockReturnValue(<div data-testid="outlet">Page Content</div>);

describe('Layout - 渲染基础', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseLocation.mockReturnValue({ pathname: '/' } as any);
  });

  it('应该渲染布局容器', () => {
    render(<Layout />);

    expect(screen.getByTestId('outlet')).toBeInTheDocument();
  });

  it('应该渲染6个底部导航项', () => {
    render(<Layout />);

    expect(screen.getByText('首页')).toBeInTheDocument();
    expect(screen.getByText('心情')).toBeInTheDocument();
    expect(screen.getByText('项目')).toBeInTheDocument();
    expect(screen.getByText('学习')).toBeInTheDocument();
    expect(screen.getByText('随手记')).toBeInTheDocument();
    expect(screen.getByText('设置')).toBeInTheDocument();
  });

  it('应该在首页时高亮"首页"导航项', () => {
    mockUseLocation.mockReturnValue({ pathname: '/' } as any);
    const { container } = render(<Layout />);

    const homeIcon = container.querySelector('button svg');
    const homeLabel = screen.getByText('首页');
    expect(homeIcon).toHaveClass('text-[#2d6a4f]');
    expect(homeLabel).toHaveClass('text-[#2d6a4f]');
  });

  it('应该在心情页时高亮"心情"导航项', () => {
    mockUseLocation.mockReturnValue({ pathname: '/mood' } as any);
    const { container } = render(<Layout />);

    const moodIcon = container.querySelectorAll('button svg')[1];
    const moodLabel = screen.getByText('心情');
    expect(moodIcon).toHaveClass('text-[#2d6a4f]');
    expect(moodLabel).toHaveClass('text-[#2d6a4f]');
  });

  it('应该在项目页时高亮"项目"导航项', () => {
    mockUseLocation.mockReturnValue({ pathname: '/projects' } as any);
    const { container } = render(<Layout />);

    const projectsIcon = container.querySelectorAll('button svg')[2];
    const projectsLabel = screen.getByText('项目');
    expect(projectsIcon).toHaveClass('text-[#2d6a4f]');
    expect(projectsLabel).toHaveClass('text-[#2d6a4f]');
  });

  it('应该在学习页时高亮"学习"导航项', () => {
    mockUseLocation.mockReturnValue({ pathname: '/learning' } as any);
    const { container } = render(<Layout />);

    const learningIcon = container.querySelectorAll('button svg')[3];
    const learningLabel = screen.getByText('学习');
    expect(learningIcon).toHaveClass('text-[#2d6a4f]');
    expect(learningLabel).toHaveClass('text-[#2d6a4f]');
  });

  it('应该在随手记页时高亮"随手记"导航项', () => {
    mockUseLocation.mockReturnValue({ pathname: '/notes' } as any);
    const { container } = render(<Layout />);

    const notesIcon = container.querySelectorAll('button svg')[4];
    const notesLabel = screen.getByText('随手记');
    expect(notesIcon).toHaveClass('text-[#2d6a4f]');
    expect(notesLabel).toHaveClass('text-[#2d6a4f]');
  });

  it('应该在设置页时高亮"设置"导航项', () => {
    mockUseLocation.mockReturnValue({ pathname: '/settings' } as any);
    const { container } = render(<Layout />);

    const settingsIcon = container.querySelectorAll('button svg')[5];
    const settingsLabel = screen.getByText('设置');
    expect(settingsIcon).toHaveClass('text-[#2d6a4f]');
    expect(settingsLabel).toHaveClass('text-[#2d6a4f]');
  });

  it('非激活状态的导航项应该是灰色', () => {
    mockUseLocation.mockReturnValue({ pathname: '/' } as any);
    render(<Layout />);

    const moodLabel = screen.getByText('心情');
    expect(moodLabel).toHaveClass('text-gray-400');
  });
});

describe('Layout - 导航功能', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseLocation.mockReturnValue({ pathname: '/' } as any);
  });

  it('点击首页导航应该导航到 /', async () => {
    const user = userEvent.setup();
    render(<Layout />);

    const homeButton = screen.getByText('首页').closest('button');
    if (homeButton) {
      await user.click(homeButton);
      expect(mockNavigate).toHaveBeenCalledWith('/');
    }
  });

  it('点击心情导航应该导航到 /mood', async () => {
    const user = userEvent.setup();
    render(<Layout />);

    const moodButton = screen.getByText('心情').closest('button');
    if (moodButton) {
      await user.click(moodButton);
      expect(mockNavigate).toHaveBeenCalledWith('/mood');
    }
  });

  it('点击项目导航应该导航到 /projects', async () => {
    const user = userEvent.setup();
    render(<Layout />);

    const projectsButton = screen.getByText('项目').closest('button');
    if (projectsButton) {
      await user.click(projectsButton);
      expect(mockNavigate).toHaveBeenCalledWith('/projects');
    }
  });

  it('点击学习导航应该导航到 /learning', async () => {
    const user = userEvent.setup();
    render(<Layout />);

    const learningButton = screen.getByText('学习').closest('button');
    if (learningButton) {
      await user.click(learningButton);
      expect(mockNavigate).toHaveBeenCalledWith('/learning');
    }
  });

  it('点击随手记导航应该导航到 /notes', async () => {
    const user = userEvent.setup();
    render(<Layout />);

    const notesButton = screen.getByText('随手记').closest('button');
    if (notesButton) {
      await user.click(notesButton);
      expect(mockNavigate).toHaveBeenCalledWith('/notes');
    }
  });

  it('点击设置导航应该导航到 /settings', async () => {
    const user = userEvent.setup();
    render(<Layout />);

    const settingsButton = screen.getByText('设置').closest('button');
    if (settingsButton) {
      await user.click(settingsButton);
      expect(mockNavigate).toHaveBeenCalledWith('/settings');
    }
  });
});

describe('Layout - Survey 页面隐藏导航', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('在 /survey 路由时应该隐藏底部导航栏', () => {
    mockUseLocation.mockReturnValue({ pathname: '/survey' } as any);
    const { container } = render(<Layout />);

    const bottomNav = container.querySelector('.absolute.bottom-0');
    expect(bottomNav).not.toBeInTheDocument();
  });

  it('在 /survey/some 子路由时应该隐藏底部导航栏', () => {
    mockUseLocation.mockReturnValue({ pathname: '/survey/question/1' } as any);
    const { container } = render(<Layout />);

    const bottomNav = container.querySelector('.absolute.bottom-0');
    expect(bottomNav).not.toBeInTheDocument();
  });

  it('在非 survey 路由时应该显示底部导航栏', () => {
    mockUseLocation.mockReturnValue({ pathname: '/' } as any);
    const { container } = render(<Layout />);

    const bottomNav = container.querySelector('.absolute.bottom-0');
    expect(bottomNav).toBeInTheDocument();
  });
});

describe('Layout - 响应式布局', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseLocation.mockReturnValue({ pathname: '/' } as any);
  });

  it('应该有最大宽度限制', () => {
    const { container } = render(<Layout />);

    const containerDiv = container.querySelector('.max-w-\\[430px\\]');
    expect(containerDiv).toBeInTheDocument();
  });

  it('应该居中显示', () => {
    const { container } = render(<Layout />);

    const containerDiv = container.querySelector('.justify-center');
    expect(containerDiv).toBeInTheDocument();
  });

  it('内容区域应该有正确的 padding', () => {
    const { container } = render(<Layout />);

    const contentArea = container.querySelector('.pb-\\[64px\\]');
    expect(contentArea).toBeInTheDocument();
  });

  it('Survey 页面内容区域不需要底部 padding', () => {
    mockUseLocation.mockReturnValue({ pathname: '/survey' } as any);
    const { container } = render(<Layout />);

    const contentArea = container.querySelector('.pb-\\[64px\\]');
    expect(contentArea).not.toBeInTheDocument();
  });
});

describe('Layout - 活动指示器', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('激活状态应该显示底部小圆点', () => {
    mockUseLocation.mockReturnValue({ pathname: '/' } as any);
    const { container } = render(<Layout />);

    const activeIndicator = container.querySelector('.bg-\\[\\#2d6a4f\\].rounded-full');
    expect(activeIndicator).toBeInTheDocument();
  });

  it('激活状态的图标应该有更粗的描边', () => {
    mockUseLocation.mockReturnValue({ pathname: '/' } as any);
    render(<Layout />);

    // 检查激活按钮的 SVG 元素
    const homeButton = screen.getByText('首页').closest('button');
    const svg = homeButton?.querySelector('svg');
    expect(svg?.getAttribute('stroke-width')).toBe('2.5');
  });

  it('非激活状态的图标应该有较细的描边', () => {
    mockUseLocation.mockReturnValue({ pathname: '/' } as any);
    render(<Layout />);

    const moodButton = screen.getByText('心情').closest('button');
    const svg = moodButton?.querySelector('svg');
    expect(svg?.getAttribute('stroke-width')).toBe('1.8');
  });
});

describe('Layout - 路由匹配逻辑', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('根路径 / 应该匹配首页', () => {
    mockUseLocation.mockReturnValue({ pathname: '/' } as any);
    render(<Layout />);

    const homeLabel = screen.getByText('首页');
    expect(homeLabel).toHaveClass('text-[#2d6a4f]');
  });

  it('子路径应该匹配父导航（如 /mood/trends 匹配心情）', () => {
    mockUseLocation.mockReturnValue({ pathname: '/mood/trends' } as any);
    render(<Layout />);

    const moodLabel = screen.getByText('心情');
    expect(moodLabel).toHaveClass('text-[#2d6a4f]');
  });

  it('项目子路径应该匹配项目导航', () => {
    mockUseLocation.mockReturnValue({ pathname: '/projects/detail/1' } as any);
    render(<Layout />);

    const projectsLabel = screen.getByText('项目');
    expect(projectsLabel).toHaveClass('text-[#2d6a4f]');
  });

  it('学习子路径应该匹配学习导航', () => {
    mockUseLocation.mockReturnValue({ pathname: '/learning/plan/1' } as any);
    render(<Layout />);

    const learningLabel = screen.getByText('学习');
    expect(learningLabel).toHaveClass('text-[#2d6a4f]');
  });
});
