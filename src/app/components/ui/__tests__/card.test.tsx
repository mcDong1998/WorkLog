import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '../card';

describe('Card 组件', () => {
  it('应该渲染 Card 容器', () => {
    render(<Card>卡片内容</Card>);
    expect(screen.getByText('卡片内容')).toBeInTheDocument();
  });

  it('应该渲染 CardHeader', () => {
    render(
      <Card>
        <CardHeader>头部内容</CardHeader>
      </Card>
    );
    expect(screen.getByText('头部内容')).toBeInTheDocument();
  });

  it('应该渲染 CardTitle', () => {
    render(
      <Card>
        <CardTitle>卡片标题</CardTitle>
      </Card>
    );
    expect(screen.getByText('卡片标题')).toBeInTheDocument();
  });

  it('应该渲染 CardDescription', () => {
    render(
      <Card>
        <CardDescription>卡片描述</CardDescription>
      </Card>
    );
    expect(screen.getByText('卡片描述')).toBeInTheDocument();
  });

  it('应该渲染 CardContent', () => {
    render(
      <Card>
        <CardContent>内容区域</CardContent>
      </Card>
    );
    expect(screen.getByText('内容区域')).toBeInTheDocument();
  });

  it('应该渲染 CardFooter', () => {
    render(
      <Card>
        <CardFooter>底部内容</CardFooter>
      </Card>
    );
    expect(screen.getByText('底部内容')).toBeInTheDocument();
  });

  it('应该支持组合使用', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>标题</CardTitle>
          <CardDescription>描述</CardDescription>
        </CardHeader>
        <CardContent>内容</CardContent>
        <CardFooter>底部</CardFooter>
      </Card>
    );

    expect(screen.getByText('标题')).toBeInTheDocument();
    expect(screen.getByText('描述')).toBeInTheDocument();
    expect(screen.getByText('内容')).toBeInTheDocument();
    expect(screen.getByText('底部')).toBeInTheDocument();
  });

  it('应该支持自定义 className', () => {
    render(
      <Card className="custom-card">
        <CardContent>内容</CardContent>
      </Card>
    );

    const card = screen.getByText('内容').closest('.custom-card');
    expect(card).toBeInTheDocument();
  });
});
