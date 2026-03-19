import { useNavigate } from 'react-router';
import {
  ClipboardCheck,
  PenLine,
  CalendarCheck,
  TrendingUp,
  Flame,
  Sparkles,
  FolderKanban,
  Check,
  X,
} from 'lucide-react';
import {
  getTodayRecord,
  getWeekRecordCount,
  getWorkdaysThisWeek,
  getDailyRecords,
  FEELING_MAP,
  saveQuickNote,
  genId,
} from '../store';
import { useState, useEffect } from 'react';

export function HomePage() {
  const navigate = useNavigate();
  const [todayDone, setTodayDone] = useState(false);
  const [weekCount, setWeekCount] = useState(0);
  const [weekDays, setWeekDays] = useState(5);
  const [streak, setStreak] = useState(0);
  const [lastFeeling, setLastFeeling] = useState<string | null>(null);

  // Quick note inline state
  const [showQuickNote, setShowQuickNote] = useState(false);
  const [quickNoteText, setQuickNoteText] = useState('');
  const [quickNoteSaved, setQuickNoteSaved] = useState(false);
  const [quickNoteTags, setQuickNoteTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    const today = getTodayRecord();
    setTodayDone(!!today);
    setWeekCount(getWeekRecordCount());
    setWeekDays(getWorkdaysThisWeek());
    if (today) setLastFeeling(today.work_feeling);

    // Calculate consecutive streak
    const records = getDailyRecords();
    const dates = new Set(records.map((r) => r.date));
    let s = 0;
    const d = new Date();
    for (let i = 0; i < 365; i++) {
      const ds = d.toISOString().split('T')[0];
      const dow = d.getDay();
      if (dow === 0 || dow === 6) {
        d.setDate(d.getDate() - 1);
        continue;
      }
      if (dates.has(ds)) {
        s++;
        d.setDate(d.getDate() - 1);
      } else if (i === 0) {
        d.setDate(d.getDate() - 1);
        continue;
      } else {
        break;
      }
    }
    setStreak(s);
  }, []);

  const today = new Date();
  const dateStr = today.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  const weekPct = weekDays > 0 ? Math.round((weekCount / weekDays) * 100) : 0;

  const handleSaveQuickNote = () => {
    if (!quickNoteText.trim()) return;
    saveQuickNote({
      id: genId(),
      content: quickNoteText.trim(),
      created_at: new Date().toISOString(),
      tags: quickNoteTags,
    });
    setQuickNoteText('');
    setQuickNoteTags([]);
    setNewTag('');
    setQuickNoteTags([]);
    setNewTag('');
    setQuickNoteSaved(true);
    setTimeout(() => {
      setQuickNoteSaved(false);
      setShowQuickNote(false);
    }, 1200);
  };

  const handleAddTag = () => {
    if (newTag.trim() && !quickNoteTags.includes(newTag.trim())) {
      setQuickNoteTags([...quickNoteTags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setQuickNoteTags(quickNoteTags.filter((t) => t !== tag));
  };

  return (
    <div className="min-h-full">
      {/* Fixed Header Banner */}
      <div className="fixed top-0 left-0 right-0 max-w-[430px] mx-auto bg-gradient-to-br from-[#2d6a4f] via-[#40916c] to-[#52b788] px-5 pt-5 pb-8 z-40">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
          <span className="text-white text-[20px]">Happy Worker</span>
        </div>
        <p className="text-white/60 text-[12px] ml-10">{dateStr}</p>
      </div>

      {/* Content with top padding */}
      <div className="px-4 pt-48">
        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-2.5 mb-4">
          {/* Week Progress */}
          <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-[#d8f3dc]">
            <div className="text-[22px] text-[#2d6a4f] mb-0.5">
              {weekCount}
              <span className="text-[14px] text-gray-400">/{weekDays}</span>
            </div>
            <div className="text-[11px] text-gray-400 mb-1.5">本周记录</div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#40916c] rounded-full transition-all"
                style={{ width: `${weekPct}%` }}
              />
            </div>
          </div>

          {/* Streak */}
          <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-[#d8f3dc]">
            <div className="flex items-center gap-1 mb-0.5">
              <Flame size={16} className="text-orange-400" />
              <div className="text-[22px] text-orange-400">{streak}</div>
            </div>
            <div className="text-[11px] text-gray-400">连续打卡</div>
            <div className="text-[10px] text-orange-300 mt-1.5">
              {streak >= 5 ? '🔥 势头不错！' : streak > 0 ? '继续保持' : '开始打卡'}
            </div>
          </div>

          {/* Today mood — emoji only, no duplicate in header */}
          <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-[#d8f3dc]">
            <div className="text-[22px] mb-0.5">
              {lastFeeling ? FEELING_MAP[lastFeeling]?.emoji : '—'}
            </div>
            <div className="text-[11px] text-gray-400 mb-1.5">今日状态</div>
            <div className="text-[10px] text-gray-300">
              {lastFeeling ? FEELING_MAP[lastFeeling]?.label : '未记录'}
            </div>
          </div>
        </div>

        {/* Main Action Card */}
        <button
          onClick={() => !todayDone && navigate('/survey')}
          disabled={todayDone}
          className={`w-full rounded-2xl p-5 mb-3 flex items-center gap-4 transition-all active:scale-[0.98] shadow-sm ${
            todayDone
              ? 'bg-white border border-[#d8f3dc]'
              : 'bg-gradient-to-r from-[#2d6a4f] to-[#52b788] shadow-lg shadow-green-200'
          }`}
        >
          <div
            className={`rounded-2xl flex items-center justify-center shrink-0 ${
              todayDone ? 'bg-green-50' : 'bg-white/20'
            }`}
            style={{ width: 52, height: 52 }}
          >
            {todayDone ? (
              <CalendarCheck size={26} className="text-[#40916c]" />
            ) : (
              <ClipboardCheck size={26} className="text-white" />
            )}
          </div>
          <div className="text-left flex-1">
            <div
              className={`text-[17px] mb-0.5 ${
                todayDone ? 'text-gray-600' : 'text-white'
              }`}
            >
              {todayDone ? '今日复盘已完成' : '开始今日复盘'}
            </div>
            <div
              className={`text-[12px] ${
                todayDone ? 'text-gray-400' : 'text-white/70'
              }`}
            >
              {todayDone ? '明天继续保持，你很棒 ✨' : '回顾今天，记录成长与进步'}
            </div>
          </div>
          {!todayDone && (
            <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
              <span className="text-white text-[18px]">→</span>
            </div>
          )}
        </button>

        {/* Quick Note Card — inline input, no navigation */}
        <div className="rounded-2xl mb-3 bg-white border border-[#d8f3dc] shadow-sm overflow-hidden">
          <button
            onClick={() => { setShowQuickNote(true); setQuickNoteSaved(false); }}
            className={`w-full p-4 flex items-center gap-4 transition-all active:scale-[0.98] ${showQuickNote ? 'pb-2' : ''}`}
          >
            <div
              className="rounded-2xl bg-amber-50 flex items-center justify-center shrink-0"
              style={{ width: 48, height: 48 }}
            >
              <PenLine size={22} className="text-amber-500" />
            </div>
            <div className="text-left flex-1">
              <div className="text-[15px] text-gray-800">随手记</div>
              <div className="text-[12px] text-gray-400">随时记录灵感与想法</div>
            </div>
            {!showQuickNote && (
              <div className="text-gray-200 text-[18px]">›</div>
            )}
          </button>

          {/* Inline input area */}
          {showQuickNote && !quickNoteSaved && (
            <div className="px-4 pb-4">
              <textarea
                autoFocus
                value={quickNoteText}
                onChange={(e) => setQuickNoteText(e.target.value)}
                placeholder="写下你的想法..."
                className="w-full border border-gray-100 bg-[#f4faf6] rounded-xl px-3 py-2.5 text-[14px] min-h-[80px] resize-none outline-none focus:border-[#40916c] mb-2"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    handleSaveQuickNote();
                  }
                }}
              />
              {/* Tags input */}
              <div className="mb-2">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  {quickNoteTags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#2d6a4f]/10 text-[#2d6a4f] text-[11px] rounded-full"
                    >
                      {tag}
                      <button onClick={() => handleRemoveTag(tag)} className="hover:text-red-400">
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="添加标签..."
                    className="flex-1 border border-gray-100 bg-[#f4faf6] rounded-lg px-2 py-1.5 text-[12px] outline-none focus:border-[#40916c]"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                  />
                  <button
                    onClick={handleAddTag}
                    disabled={!newTag.trim()}
                    className="px-2.5 py-1.5 bg-[#f0fdf4] text-[#2d6a4f] text-[11px] rounded-lg border border-[#b7e4c7] disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    添加
                  </button>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSaveQuickNote}
                  disabled={!quickNoteText.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-[#2d6a4f] text-white text-[13px] flex items-center justify-center gap-1.5 disabled:bg-gray-200 disabled:text-gray-400 active:scale-[0.98] transition-all"
                >
                  <Check size={14} />
                  保存
                </button>
                <button
                  onClick={() => { setShowQuickNote(false); setQuickNoteText(''); }}
                  className="py-2.5 px-4 rounded-xl border border-gray-100 text-gray-400 text-[13px] active:scale-[0.98] transition-all"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Success state */}
          {quickNoteSaved && (
            <div className="px-4 pb-4 flex items-center gap-2 text-[#40916c] text-[13px]">
              <Check size={16} />
              已保存！
            </div>
          )}
        </div>

        {/* Quick Links Grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-5">
          <button
            onClick={() => navigate('/mood')}
            className="rounded-2xl p-4 bg-white border border-[#d8f3dc] shadow-sm text-left active:scale-[0.98] transition-all"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center mb-2.5">
              <TrendingUp size={18} className="text-blue-500" />
            </div>
            <div className="text-[14px] text-gray-700">心情趋势</div>
            <div className="text-[11px] text-gray-400 mt-0.5">近30天状态</div>
          </button>
          <button
            onClick={() => navigate('/projects')}
            className="rounded-2xl p-4 bg-white border border-[#d8f3dc] shadow-sm text-left active:scale-[0.98] transition-all"
          >
            <div className="w-9 h-9 rounded-xl bg-[#d8f3dc] flex items-center justify-center mb-2.5">
              <FolderKanban size={18} className="text-[#40916c]" />
            </div>
            <div className="text-[14px] text-gray-700">项目进度</div>
            <div className="text-[11px] text-gray-400 mt-0.5">查看各项目</div>
          </button>
        </div>
      </div>
    </div>
  );
}
