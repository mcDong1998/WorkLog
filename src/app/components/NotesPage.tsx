import { useState, useEffect } from 'react';
import { Plus, Search, X, Trash2 } from 'lucide-react';
import {
  getQuickNotes,
  saveQuickNote,
  deleteQuickNote,
  genId,
  type QuickNote,
} from '../store';

export function NotesPage() {
  const [notes, setNotes] = useState<QuickNote[]>([]);
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');

  useEffect(() => {
    setNotes(getQuickNotes());
  }, []);

  const refresh = () => setNotes(getQuickNotes());

  const handleAdd = () => {
    if (!newContent.trim()) return;
    const note: QuickNote = {
      id: genId(),
      content: newContent.trim(),
      created_at: new Date().toISOString(),
      tags: newTags
        .split(/[,，\s]+/)
        .map((t) => t.trim())
        .filter(Boolean),
    };
    saveQuickNote(note);
    setNewContent('');
    setNewTags('');
    setShowNew(false);
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteQuickNote(id);
    refresh();
  };

  const filtered = search
    ? notes.filter(
        (n) =>
          n.content.includes(search) ||
          n.tags.some((t) => t.includes(search))
      )
    : notes;

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const now = new Date();
    const diffDays = Math.floor(
      (now.getTime() - d.getTime()) / 86400000
    );
    const time = d.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    if (diffDays === 0) return `今天 ${time}`;
    if (diffDays === 1) return `昨天 ${time}`;
    return d.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const TAG_COLORS = [
    'bg-[#f0fdf4] text-[#2d6a4f]',
    'bg-blue-50 text-blue-500',
    'bg-amber-50 text-amber-600',
    'bg-pink-50 text-pink-500',
    'bg-purple-50 text-purple-600',
    'bg-teal-50 text-teal-600',
  ];

  const getTagColor = (tag: string) => {
    let hash = 0;
    for (let i = 0; i < tag.length; i++) hash = tag.charCodeAt(i) + hash * 31;
    return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length];
  };

  return (
    <div className="min-h-full">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 max-w-[430px] mx-auto bg-[#f4faf6] px-4 pt-5 pb-3 z-40">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[20px] text-gray-900">随手记</h2>
            <p className="text-gray-400 text-[13px]">记录灵感和想法</p>
          </div>
          <button
            onClick={() => setShowNew(!showNew)}
            className="w-10 h-10 rounded-full bg-[#2d6a4f] text-white flex items-center justify-center shadow-lg shadow-green-200 active:scale-90 transition-all"
          >
            {showNew ? <X size={18} /> : <Plus size={20} />}
          </button>
        </div>
      </div>

      {/* Content with top padding */}
      <div className="px-4 pt-32">
      {showNew && (
        <div className="bg-white rounded-2xl p-4 border border-[#b7e4c7] shadow-sm mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[14px] text-[#2d6a4f]">新建笔记</h3>
            <button
              onClick={() => {
                setShowNew(false);
                setNewContent('');
                setNewTags('');
              }}
              className="text-gray-300 hover:text-gray-500"
            >
              <X size={16} />
            </button>
          </div>
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="写下你的想法..."
            className="w-full border border-[#d8f3dc] rounded-xl px-3 py-3 bg-[#f4faf6] text-[14px] min-h-[120px] resize-none outline-none focus:border-[#40916c] mb-2.5"
            autoFocus
          />
          <input
            value={newTags}
            onChange={(e) => setNewTags(e.target.value)}
            placeholder="标签（空格或逗号分隔）"
            className="w-full border border-[#d8f3dc] rounded-xl px-3 py-2.5 bg-[#f4faf6] text-[14px] mb-3 outline-none focus:border-[#40916c]"
          />
          <button
            onClick={handleAdd}
            disabled={!newContent.trim()}
            className="w-full py-3 rounded-xl bg-[#2d6a4f] text-white text-[14px] disabled:bg-gray-200 disabled:text-gray-400 active:scale-[0.98] transition-all"
          >
            保存笔记
          </button>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-4">
        <Search
          size={15}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索笔记内容或标签..."
          className="w-full pl-9 pr-9 py-2.5 border border-gray-200 rounded-xl bg-white text-[14px] outline-none focus:border-[#2d6a4f]"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Notes list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-300">
            <div className="text-[44px] mb-2">📝</div>
            <div className="text-[14px]">
              {search ? '没有找到相关笔记' : '还没有随手记'}
            </div>
            {!search && (
              <div className="text-[12px] mt-1">点击右上角开始记录</div>
            )}
          </div>
        ) : (
          filtered.map((note) => (
            <div
              key={note.id}
              className="bg-white rounded-2xl p-4 border border-[#d8f3dc] shadow-sm group"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="text-[11px] text-gray-400">
                  {formatDate(note.created_at)}
                </div>
                <button
                  onClick={() => handleDelete(note.id)}
                  className="text-gray-200 active:text-red-400 transition-colors ml-2 opacity-0 group-hover:opacity-100 shrink-0"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="text-[14px] text-gray-700 whitespace-pre-wrap leading-relaxed">
                {note.content}
              </div>
              {note.tags.length > 0 && (
                <div className="flex gap-1.5 mt-3 flex-wrap">
                  {note.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`text-[11px] px-2 py-0.5 rounded-full ${getTagColor(tag)}`}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {filtered.length > 0 && (
        <div className="text-center mt-5 text-[11px] text-gray-300">
          共 {filtered.length} 条笔记
        </div>
      )}
      </div>
    </div>
  );
}
