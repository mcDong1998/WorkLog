import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../button';

describe('Button 组件', () => {
  it('应该渲染子元素', () => {
    render(<Button>点击我</Button>);
    expect(screen.getByRole('button')).toHaveTextContent('点击我');
  });

  it('应该应用 variant 样式', () => {
    const { rerender } = render(<Button variant="outline">Outline</Button>);
    expect(screen.getByRole('button')).toHaveClass('border');

    rerender(<Button variant="destructive">Destructive</Button>);
    expect(screen.getByRole('button')).toHaveClass('bg-destructive');
  });

  it('应该应用 size 样式', () => {
    const { rerender } = render(<Button size="sm">Small</Button>);
    expect(screen.getByRole('button')).toHaveClass('h-8');

    rerender(<Button size="lg">Large</Button>);
    expect(screen.getByRole('button')).toHaveClass('h-10');
  });

  it('disabled 状态应该禁用按钮', () => {
    render(<Button disabled>禁用</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('disabled 状态应该有透明度样式', () => {
    render(<Button disabled>禁用</Button>);
    expect(screen.getByRole('button')).toHaveClass('disabled:opacity-50');
  });

  it('应该支持 className 自定义样式', () => {
    render(<Button className="custom-class">自定义</Button>);
    expect(screen.getByRole('button')).toHaveClass('custom-class');
  });

  it('点击应该触发 onClick', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick}>点击</Button>);
    await user.click(screen.getByRole('button'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('disabled 时点击不应该触发 onClick', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick} disabled>禁用</Button>);
    await user.click(screen.getByRole('button'));

    expect(handleClick).not.toHaveBeenCalled();
  });

  it('应该传递其他 HTML 属性', () => {
    render(<Button data-testid="test-button" type="submit">提交</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-testid', 'test-button');
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('asChild 模式应该使用 Slot 组件', () => {
    render(
      <Button asChild>
        <a href="#">链接按钮</a>
      </Button>
    );
    expect(screen.getByRole('link')).toBeInTheDocument();
  });
});
