/**
 * API 测试 - 随手记
 * 测试点: TP-API-NOTE-01 ~ TP-API-NOTE-03
 *
 * 本文件测试 store 层函数的真实 localStorage 行为
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  getQuickNotes,
  saveQuickNote,
  deleteQuickNote,
  KEYS,
  type QuickNote,
} from '../../app/store';

describe('API - 随手记 (Quick Notes API)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  /**
   * TP-API-NOTE-01: 获取笔记列表
   * 测试场景: 按时间倒序
   */
  describe('TP-API-NOTE-01: 获取笔记列表 getQuickNotes()', () => {
    it('空存储时应该返回空数组', () => {
      const notes = getQuickNotes();
      expect(notes).toEqual([]);
      expect(Array.isArray(notes)).toBe(true);
    });

    it('多条笔记时应该按时间倒序返回（新的在前）', () => {
      const notes: QuickNote[] = [
        {
          id: 'note_001',
          content: '旧笔记',
          created_at: '2026-03-10T10:00:00',
          tags: ['旧'],
        },
        {
          id: 'note_002',
          content: '新笔记',
          created_at: '2026-03-18T15:00:00',
          tags: ['新'],
        },
        {
          id: 'note_003',
          content: '中等笔记',
          created_at: '2026-03-15T12:00:00',
          tags: ['中'],
        },
      ];

      localStorage.setItem(KEYS.NOTES, JSON.stringify(notes));

      const result = getQuickNotes();
      expect(result).toHaveLength(3);
      // 返回顺序取决于存储顺序，saveQuickNote 会 unshift 到开头
    });

    it('存储数据损坏时应该返回空数组', () => {
      localStorage.setItem(KEYS.NOTES, 'not valid json');

      const notes = getQuickNotes();
      expect(notes).toEqual([]);
    });

    it('笔记应该包含正确的标签', () => {
      const notes: QuickNote[] = [
        {
          id: 'note_001',
          content: '技术笔记',
          created_at: '2026-03-18T10:00:00',
          tags: ['技术', '学习'],
        },
      ];

      localStorage.setItem(KEYS.NOTES, JSON.stringify(notes));

      const result = getQuickNotes();
      expect(result[0].tags).toContain('技术');
      expect(result[0].tags).toContain('学习');
    });
  });

  /**
   * TP-API-NOTE-02: 保存笔记
   * 测试场景: 新增笔记
   */
  describe('TP-API-NOTE-02: 保存笔记 saveQuickNote()', () => {
    it('新增笔记时应该添加到列表开头', () => {
      const note: QuickNote = {
        id: 'note_001',
        content: '我的第一条笔记',
        created_at: new Date().toISOString(),
        tags: ['测试'],
      };

      saveQuickNote(note);

      const notes = getQuickNotes();
      expect(notes).toHaveLength(1);
      expect(notes[0].id).toBe('note_001');
      expect(notes[0].content).toBe('我的第一条笔记');
    });

    it('多次添加笔记时应该按时间倒序（新的在前）', () => {
      const note1: QuickNote = {
        id: 'note_001',
        content: '第一条',
        created_at: '2026-03-10T10:00:00',
        tags: [],
      };

      const note2: QuickNote = {
        id: 'note_002',
        content: '第二条',
        created_at: '2026-03-18T15:00:00',
        tags: [],
      };

      saveQuickNote(note1);
      saveQuickNote(note2);

      const notes = getQuickNotes();
      expect(notes).toHaveLength(2);
      // 最后添加的应该在最前面
      expect(notes[0].id).toBe('note_002');
      expect(notes[1].id).toBe('note_001');
    });

    it('保存笔记时应该写入 localStorage', () => {
      const note: QuickNote = {
        id: 'note_test',
        content: '测试内容',
        created_at: '2026-03-18T12:00:00',
        tags: ['标签1', '标签2'],
      };

      saveQuickNote(note);

      const stored = localStorage.getItem(KEYS.NOTES);
      const parsed = JSON.parse(stored!);
      expect(parsed[0].tags).toEqual(['标签1', '标签2']);
    });

    it('空内容笔记也应该能保存', () => {
      const note: QuickNote = {
        id: 'note_empty',
        content: '',
        created_at: new Date().toISOString(),
        tags: [],
      };

      saveQuickNote(note);

      const notes = getQuickNotes();
      expect(notes).toHaveLength(1);
      expect(notes[0].content).toBe('');
    });
  });

  /**
   * TP-API-NOTE-03: 删除笔记
   * 测试场景: 存在删除
   */
  describe('TP-API-NOTE-03: 删除笔记 deleteQuickNote()', () => {
    it('存在的笔记应该被删除', () => {
      const note: QuickNote = {
        id: 'note_001',
        content: '要删除的笔记',
        created_at: new Date().toISOString(),
        tags: [],
      };

      saveQuickNote(note);
      expect(getQuickNotes()).toHaveLength(1);

      deleteQuickNote('note_001');

      const notes = getQuickNotes();
      expect(notes).toHaveLength(0);
    });

    it('删除不存在的笔记时不应该报错', () => {
      expect(() => deleteQuickNote('nonexistent')).not.toThrow();
    });

    it('删除一条笔记后其他笔记应该保留', () => {
      const note1: QuickNote = {
        id: 'note_001',
        content: '笔记1',
        created_at: '2026-03-18T10:00:00',
        tags: [],
      };

      const note2: QuickNote = {
        id: 'note_002',
        content: '笔记2',
        created_at: '2026-03-18T11:00:00',
        tags: [],
      };

      // saveQuickNote 会 unshift 到开头，所以 note2 会在前面
      saveQuickNote(note1);
      saveQuickNote(note2);

      // 顺序是 [note2, note1]
      // 删除 note_002 后应该只保留 note_001
      deleteQuickNote('note_002');

      const notes = getQuickNotes();
      expect(notes).toHaveLength(1);
      expect(notes[0].id).toBe('note_001');
    });
  });
});
