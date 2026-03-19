import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from '../input';

describe('Input 组件', () => {
  it('应该渲染 input 元素', () => {
    render(<Input />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('应该显示 placeholder', () => {
    render(<Input placeholder="请输入内容" />);
    expect(screen.getByPlaceholderText('请输入内容')).toBeInTheDocument();
  });

  it('应该支持受控模式', () => {
    const { rerender } = render(<Input value="初始值" readOnly />);
    expect(screen.getByRole('textbox')).toHaveValue('初始值');

    rerender(<Input value="新值" readOnly />);
    expect(screen.getByRole('textbox')).toHaveValue('新值');
  });

  it('onChange 应该触发', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<Input onChange={handleChange} />);
    const input = screen.getByRole('textbox');

    await user.type(input, 'hello');

    expect(handleChange).toHaveBeenCalled();
  });

  it('disabled 状态应该禁用输入', () => {
    render(<Input disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('应该支持自定义 type', () => {
    render(<Input type="password" />);
    // password 类型不使用 textbox role
    const input = screen.getByDisplayValue('');
    expect(input).toHaveAttribute('type', 'password');
  });

  it('应该支持自定义 className', () => {
    render(<Input className="custom-input" />);
    expect(screen.getByRole('textbox')).toHaveClass('custom-input');
  });

  it('应该支持其他 HTML 属性', () => {
    render(<Input name="username" maxLength={10} />);
    expect(screen.getByRole('textbox')).toHaveAttribute('name', 'username');
    expect(screen.getByRole('textbox')).toHaveAttribute('maxlength', '10');
  });
});
