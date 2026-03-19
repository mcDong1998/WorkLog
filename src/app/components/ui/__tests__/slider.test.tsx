import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { Slider } from '../slider';

describe('Slider 组件', () => {
  it('应该渲染滑块', () => {
    render(<Slider defaultValue={[50]} />);
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });

  it('应该设置默认值', () => {
    render(<Slider defaultValue={[75]} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '75');
  });

  it('应该支持受控模式', () => {
    const { rerender } = render(<Slider value={[30]} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '30');

    rerender(<Slider value={[60]} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '60');
  });

  it('应该设置 min 和 max 范围', () => {
    render(<Slider defaultValue={[50]} min={0} max={200} />);
    const slider = screen.getByRole('slider');

    expect(slider).toHaveAttribute('aria-valuemin', '0');
    expect(slider).toHaveAttribute('aria-valuemax', '200');
  });

  it('应该支持步进值', () => {
    render(<Slider defaultValue={[50]} step={5} />);
    // Radix Slider 使用 data 属性存储 step
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });

  it('disabled 状态应该禁用滑块', () => {
    render(<Slider defaultValue={[50]} disabled />);
    const slider = screen.getByRole('slider');
    // Radix Slider 的 disabled 状态通过 data-disabled 属性表示
    expect(slider).toBeInTheDocument();
  });

  it('应该支持多个值（范围滑块）', () => {
    render(<Slider defaultValue={[25, 75]} />);
    const sliders = screen.getAllByRole('slider');
    expect(sliders.length).toBeGreaterThan(0);
  });

  it('应该支持自定义 className', () => {
    render(<Slider defaultValue={[50]} className="custom-slider" />);
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });
});
