import { useState, useEffect } from 'react';
import { getDailyRecords, FEELING_MAP, type DailyRecord } from '../store';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LineChart,
  Line,
} from 'recharts';

type TabType = 'mood' | 'communication';

export function MoodPage() {
  const [records, setRecords] = useState<DailyRecord[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('mood');

  useEffect(() => {
    const all = getDailyRecords();
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);
    setRecords(
      all
        .filter((r) => new Date(r.date) >= cutoff)
        .sort((a, b) => a.date.localeCompare(b.date))
    );
  }, []);

  const feelingCounts: Record<string, number> = {
    fulfilled: 0,
    okay: 0,
    average: 0,
    poor: 0,
  };
  records.forEach((r) => {
    if (r.work_feeling) feelingCounts[r.work_feeling]++;
  });
  const total = records.length || 1;

  const chartData = records.map((r) => ({
    date: r.date.slice(5),
    value: FEELING_MAP[r.work_feeling]?.value || 0,
    feeling: r.work_feeling,
    label: FEELING_MAP[r.work_feeling]?.label || '',
  }));

  // Communication time chart data
  const wasteTimeValues: Record<string, number> = {
    '无': 0,
    '0-30分钟': 0.5,
    '30-60分钟': 1,
    '1-2小时': 2,
    '2小时以上': 3,
  };
  const commChartData = records
    .filter((r) => r.communication?.waste_time)
    .map((r) => ({
      date: r.date.slice(5),
      value: wasteTimeValues[r.communication?.waste_time] || 0,
      label: r.communication?.waste_time || '无',
    }));

  const avgWasteTime = commChartData.length > 0
    ? commChartData.reduce((sum, d) => sum + d.value, 0) / commChartData.length
    : 0;

  const weekDayLabels = ['一', '二', '三', '四', '五'];
  const getThisWeekData = () => {
    const now = new Date();
    const day = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((day === 0 ? 7 : day) - 1));
    monday.setHours(0, 0, 0, 0);

    return weekDayLabels.map((label, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const ds = d.toISOString().split('T')[0];
      const rec = records.find((r) => r.date === ds);
      return { label, date: ds, feeling: rec?.work_feeling || null };
    });
  };

  const weekData = getThisWeekData();
  const dominantMood = Object.entries(feelingCounts).sort(
    ([, a], [, b]) => b - a
  )[0]?.[0];

  const CustomTooltip = ({
    active,
    payload,
  }: {
    active?: boolean;
    payload?: Array<{ payload: (typeof chartData)[0] }>;
  }) => {
    if (active && payload?.length) {
      const d = payload[0].payload;
      const meta = FEELING_MAP[d.feeling];
      return (
        <div className="bg-white shadow-lg rounded-xl px-3 py-2 border border-[#d8f3dc]">
          <div className="text-[11px] text-gray-400 mb-0.5">{d.date}</div>
          <div className="text-[13px] flex items-center gap-1">
            <span>{meta?.emoji}</span>
            <span style={{ color: meta?.color }}>{meta?.label}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-full">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 max-w-[430px] mx-auto bg-[#f4faf6] px-4 pt-5 pb-3 z-40">
        <div className="mb-0">
          <h2 className="text-[20px] text-gray-900 mb-0.5">心情趋势</h2>
          <p className="text-gray-400 text-[13px]">近 30 天的工作状态变化</p>
        </div>
      </div>

      {/* Content with top padding */}
      <div className="px-4 pt-32">

      {/* Tab Switcher */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('mood')}
          className={`flex-1 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
            activeTab === 'mood'
              ? 'bg-[#2d6a4f] text-white shadow-lg shadow-green-200'
              : 'bg-white text-gray-500 border border-gray-100'
          }`}
        >
          心情趋势
        </button>
        <button
          onClick={() => setActiveTab('communication')}
          className={`flex-1 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
            activeTab === 'communication'
              ? 'bg-[#2d6a4f] text-white shadow-lg shadow-green-200'
              : 'bg-white text-gray-500 border border-gray-100'
          }`}
        >
          沟通时间
        </button>
      </div>

      {/* Mood Tab Content */}
      {activeTab === 'mood' && (
        <div>
          {/* Summary Banner */}
          {records.length > 0 && dominantMood && (
        <div
          className="rounded-2xl p-4 mb-4 flex items-center gap-3 border"
          style={{
            backgroundColor: `${FEELING_MAP[dominantMood]?.color}12`,
            borderColor: `${FEELING_MAP[dominantMood]?.color}30`,
          }}
        >
          <div className="text-[36px]">{FEELING_MAP[dominantMood]?.emoji}</div>
          <div>
            <div className="text-[12px] text-gray-500">近期主要状态</div>
            <div
              className="text-[17px]"
              style={{ color: FEELING_MAP[dominantMood]?.color }}
            >
              {FEELING_MAP[dominantMood]?.label}
            </div>
            <div className="text-[12px] text-gray-400">
              共 {records.length} 天记录
            </div>
          </div>
        </div>
      )}

      {/* Bar Chart */}
      <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc] mb-4 shadow-sm">
        <h3 className="text-[14px] text-gray-600 mb-3">每日状态趋势</h3>
        {chartData.length === 0 ? (
          <div className="h-[160px] flex items-center justify-center text-gray-300 text-[13px]">
            暂无数据
          </div>
        ) : (
          <div className="h-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barCategoryGap="20%">
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 9, fill: '#9ca3af' }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  domain={[0, 4]}
                  ticks={[1, 2, 3, 4]}
                  tickFormatter={(v: number) =>
                    ['', '欠佳', '一般', '还好', '充实'][v] || ''
                  }
                  tick={{ fontSize: 9, fill: '#9ca3af' }}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: 'rgba(45,106,79,0.06)' }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={20}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={FEELING_MAP[entry.feeling]?.color || '#e5e7eb'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Stats breakdown */}
      <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc] mb-4 shadow-sm">
        <h3 className="text-[14px] text-gray-600 mb-3">
          统计概览（近 30 天）
        </h3>
        <div className="space-y-3">
          {Object.entries(FEELING_MAP).map(([key, meta]) => {
            const count = feelingCounts[key] || 0;
            const pct = Math.round((count / total) * 100);
            return (
              <div key={key} className="flex items-center gap-3">
                <span className="text-[22px] w-8 text-center">{meta.emoji}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-[12px] mb-1.5">
                    <span className="text-gray-700">{meta.label}</span>
                    <span className="text-gray-400">
                      {count} 天 · {pct}%
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weekly heatmap */}
      <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc] shadow-sm">
        <h3 className="text-[14px] text-gray-600 mb-3">本周打卡</h3>
        <div className="flex justify-around">
          {weekData.map((d) => {
            const meta = d.feeling ? FEELING_MAP[d.feeling] : null;
            const isToday = d.date === new Date().toISOString().split('T')[0];
            return (
              <div key={d.label} className="flex flex-col items-center gap-2">
                <div
                  className={`text-[11px] ${
                    isToday ? 'text-[#2d6a4f]' : 'text-gray-400'
                  }`}
                >
                  周{d.label}
                </div>
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center text-[20px] border-2 transition-all ${
                    isToday ? 'border-[#2d6a4f]/30' : 'border-transparent'
                  }`}
                  style={{
                    backgroundColor: meta ? `${meta.color}20` : '#f3f4f6',
                  }}
                >
                  {meta ? (
                    meta.emoji
                  ) : (
                    <span className="text-gray-300 text-[14px]">—</span>
                  )}
                </div>
                {isToday && (
                  <div className="w-1 h-1 rounded-full bg-[#2d6a4f]" />
                )}
              </div>
            );
          })}
        </div>
      </div>
        </div>
      )}

      {/* Communication Tab Content */}
      {activeTab === 'communication' && (
        <div>
          {/* Summary Banner */}
      {commChartData.length > 0 && (
        <div
          className="rounded-2xl p-4 mb-4 flex items-center gap-3 border"
          style={{
            backgroundColor: avgWasteTime < 1 ? '#22c55e12' : avgWasteTime < 2 ? '#eab30812' : '#ef444412',
            borderColor: avgWasteTime < 1 ? '#22c55e30' : avgWasteTime < 2 ? '#eab30830' : '#ef444430',
          }}
        >
          <div className="text-[36px]">
            {avgWasteTime < 1 ? '😊' : avgWasteTime < 2 ? '😐' : '😔'}
          </div>
          <div>
            <div className="text-[12px] text-gray-500">平均每日沟通耗时</div>
            <div
              className="text-[17px]"
              style={{ color: avgWasteTime < 1 ? '#22c55e' : avgWasteTime < 2 ? '#eab308' : '#ef4444' }}
            >
              {avgWasteTime < 1 ? '表现优秀' : avgWasteTime < 2 ? '有改进空间' : '需重点关注'}
            </div>
            <div className="text-[12px] text-gray-400">
              日均 {avgWasteTime.toFixed(1)} 小时
            </div>
          </div>
        </div>
      )}

      {/* Line Chart */}
      <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc] mb-4 shadow-sm">
        <h3 className="text-[14px] text-gray-600 mb-3">每日沟通耗时趋势</h3>
        {commChartData.length === 0 ? (
          <div className="h-[160px] flex items-center justify-center text-gray-300 text-[13px]">
            暂无数据
          </div>
        ) : (
          <div className="h-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={commChartData}>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 9, fill: '#9ca3af' }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  domain={[0, 3.5]}
                  ticks={[0, 1, 2, 3]}
                  tickFormatter={(v: number) =>
                    ['', '30分钟', '1小时', '2小时+'][v] || ''
                  }
                  tick={{ fontSize: 9, fill: '#9ca3af' }}
                  tickLine={false}
                  axisLine={false}
                  width={50}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload?.length) {
                      const d = payload[0].payload;
                      return (
                        <div className="bg-white shadow-lg rounded-xl px-3 py-2 border border-[#d8f3dc]">
                          <div className="text-[11px] text-gray-400 mb-0.5">{d.date}</div>
                          <div className="text-[13px] text-gray-700">{d.label}</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#2d6a4f"
                  strokeWidth={2}
                  dot={{ fill: '#2d6a4f', r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Stats breakdown */}
      <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc] mb-4 shadow-sm">
        <h3 className="text-[14px] text-gray-600 mb-3">
          耗时分布（近 30 天）
        </h3>
        <div className="space-y-3">
          {[
            { label: '无', value: '无', color: '#22c55e', key: '无' },
            { label: '0-30分钟', value: '0-30分钟', color: '#84cc16', key: '0-30分钟' },
            { label: '30-60分钟', value: '30-60分钟', color: '#eab308', key: '30-60分钟' },
            { label: '1-2小时', value: '1-2小时', color: '#f97316', key: '1-2小时' },
            { label: '2小时以上', value: '2小时以上', color: '#ef4444', key: '2小时以上' },
          ].map((item) => {
            const count = records.filter((r) => r.communication?.waste_time === item.key).length;
            const pct = Math.round((count / total) * 100);
            return (
              <div key={item.key} className="flex items-center gap-3">
                <span className="text-[14px] w-20">{item.label}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-[12px] mb-1.5">
                    <span className="text-gray-400">{count} 天</span>
                    <span className="text-gray-400">{pct}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weekly summary */}
      <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc] shadow-sm">
        <h3 className="text-[14px] text-gray-600 mb-3">本周沟通耗时</h3>
        <div className="flex justify-around">
          {weekData.map((d) => {
            const rec = records.find((r) => r.date === d.date);
            const wasteTime = rec?.communication?.waste_time || '无';
            const value = wasteTimeValues[wasteTime] || 0;
            const isToday = d.date === new Date().toISOString().split('T')[0];
            return (
              <div key={d.label} className="flex flex-col items-center gap-2">
                <div className={`text-[11px] ${isToday ? 'text-[#2d6a4f]' : 'text-gray-400'}`}>
                  周{d.label}
                </div>
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center text-[12px] border-2 transition-all ${
                    isToday ? 'border-[#2d6a4f]/30' : 'border-transparent'
                  }`}
                  style={{
                    backgroundColor: value === 0 ? '#22c55e20' : value <= 1 ? '#eab30820' : '#ef444420',
                  }}
                >
                  {wasteTime}
                </div>
                {isToday && <div className="w-1 h-1 rounded-full bg-[#2d6a4f]" />}
              </div>
            );
          })}
        </div>
      </div>
        </div>
      )}
      </div>
    </div>
  );
}
