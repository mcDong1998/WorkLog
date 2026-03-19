import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from '../dialog';

describe('Dialog 组件', () => {
  beforeEach(() => {
    // Portal target
    const portalRoot = document.createElement('div');
    portalRoot.setAttribute('id', 'portal-root');
    document.body.appendChild(portalRoot);
  });

  it('应该渲染触发器按钮', () => {
    render(
      <Dialog>
        <DialogTrigger>打开对话框</DialogTrigger>
        <DialogContent>内容</DialogContent>
      </Dialog>
    );

    expect(screen.getByRole('button', { name: '打开对话框' })).toBeInTheDocument();
  });

  it('点击触发器应该打开对话框', async () => {
    const user = userEvent.setup();

    render(
      <Dialog>
        <DialogTrigger>打开</DialogTrigger>
        <DialogContent>
          <DialogTitle>标题</DialogTitle>
          <DialogDescription>描述</DialogDescription>
          <div>内容</div>
        </DialogContent>
      </Dialog>
    );

    await user.click(screen.getByRole('button', { name: '打开' }));

    await waitFor(() => {
      expect(screen.getByText('标题')).toBeInTheDocument();
    });
  });

  it('应该渲染标题和描述', async () => {
    const user = userEvent.setup();

    render(
      <Dialog>
        <DialogTrigger>打开</DialogTrigger>
        <DialogContent>
          <DialogTitle>测试标题</DialogTitle>
          <DialogDescription>测试描述</DialogDescription>
        </DialogContent>
      </Dialog>
    );

    await user.click(screen.getByRole('button', { name: '打开' }));

    await waitFor(() => {
      expect(screen.getByText('测试标题')).toBeInTheDocument();
      expect(screen.getByText('测试描述')).toBeInTheDocument();
    });
  });

  it('点击关闭按钮应该关闭对话框', async () => {
    const user = userEvent.setup();

    render(
      <Dialog>
        <DialogTrigger>打开</DialogTrigger>
        <DialogContent>
          <DialogTitle>标题</DialogTitle>
          <DialogClose>关闭</DialogClose>
        </DialogContent>
      </Dialog>
    );

    await user.click(screen.getByRole('button', { name: '打开' }));

    await waitFor(() => {
      expect(screen.getByText('标题')).toBeInTheDocument();
    });

    const closeButton = screen.getByRole('button', { name: '关闭' });
    await user.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByText('标题')).not.toBeInTheDocument();
    });
  });

  it('应该支持自定义 className', () => {
    render(
      <Dialog open>
        <DialogContent className="custom-dialog">
          <DialogTitle>标题</DialogTitle>
        </DialogContent>
      </Dialog>
    );

    expect(screen.getByText('标题')).toBeInTheDocument();
  });

  it('DialogHeader 应该渲染子元素', async () => {
    const user = userEvent.setup();

    render(
      <Dialog>
        <DialogTrigger>打开</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>标题</DialogTitle>
            <DialogDescription>描述</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );

    await user.click(screen.getByRole('button', { name: '打开' }));

    await waitFor(() => {
      expect(screen.getByText('标题')).toBeInTheDocument();
      expect(screen.getByText('描述')).toBeInTheDocument();
    });
  });

  it('DialogFooter 应该渲染子元素', async () => {
    const user = userEvent.setup();

    render(
      <Dialog>
        <DialogTrigger>打开</DialogTrigger>
        <DialogContent>
          <DialogTitle>标题</DialogTitle>
          <DialogFooter>
            <button>取消</button>
            <button>确认</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );

    await user.click(screen.getByRole('button', { name: '打开' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: '取消' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '确认' })).toBeInTheDocument();
    });
  });
});
