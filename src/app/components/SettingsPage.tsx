import { useState, useEffect } from 'react';
import { Clock, Download, Database, Bell, Shield, Info } from 'lucide-react';
import {
  getSettings,
  saveSettings,
  getDailyRecords,
  getProjects,
  getLearningPlans,
  getQuickNotes,
  clearAllData,
  type AppSettings,
} from '../store';

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      onClick={onChange}
      className={`w-12 h-6 rounded-full transition-all relative shrink-0 ${
        checked ? 'bg-[#2d6a4f]' : 'bg-gray-200'
      }`}
    >
      <div
        className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all shadow-sm ${
          checked ? 'right-0.5' : 'left-0.5'
        }`}
      />
    </button>
  );
}

export function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>({
    reminder: { enabled: true, time: '18:00', workdays_only: true },
  });
  const [exported, setExported] = useState(false);

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const updateReminder = (updates: Partial<AppSettings['reminder']>) => {
    const newSettings: AppSettings = {
      ...settings,
      reminder: { ...settings.reminder, ...updates },
    };
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleExport = () => {
    const data = {
      records: getDailyRecords(),
      projects: getProjects(),
      learningPlans: getLearningPlans(),
      notes: getQuickNotes(),
      settings: getSettings(),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `happy-worker-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  const handleClear = () => {
    if (confirm('确定要清除所有数据吗？此操作不可恢复。')) {
      // clearAllData sets a flag so initMockData won't re-populate on reload
      clearAllData();
      window.location.reload();
    }
  };

  const recordCount = getDailyRecords().length;
  const projectCount = getProjects().length;
  const noteCount = getQuickNotes().length;
  const learningCount = getLearningPlans().length;

  return (
    <div className="min-h-full">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 max-w-[430px] mx-auto bg-[#f4faf6] px-4 pt-5 pb-3 z-40">
        <div className="mb-0">
          <h2 className="text-[20px] text-gray-900">设置</h2>
          <p className="text-gray-400 text-[13px]">管理偏好和数据</p>
        </div>
      </div>

      {/* Content with top padding */}
      <div className="px-4 pt-32">

      {/* Reminder Settings */}
      <div className="bg-white rounded-2xl border border-[#d8f3dc] shadow-sm mb-3 overflow-hidden">
        <div className="p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#f0fdf4] flex items-center justify-center shrink-0">
            <Bell size={18} className="text-[#2d6a4f]" />
          </div>
          <div className="flex-1">
            <div className="text-[15px] text-gray-800">每日提醒</div>
            <div className="text-[12px] text-gray-400">工作日定时提醒复盘</div>
          </div>
          <Toggle
            checked={settings.reminder.enabled}
            onChange={() =>
              updateReminder({ enabled: !settings.reminder.enabled })
            }
          />
        </div>

        {settings.reminder.enabled && (
          <>
            <div className="mx-4 border-t border-[#f0fdf4]" />
            <div className="px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock size={15} className="text-gray-400" />
                <span className="text-[14px] text-gray-600">提醒时间</span>
              </div>
              <input
                type="time"
                value={settings.reminder.time}
                onChange={(e) => updateReminder({ time: e.target.value })}
                className="bg-[#f4faf6] border border-[#d8f3dc] rounded-lg px-3 py-1.5 text-[14px] outline-none focus:border-[#2d6a4f]"
              />
            </div>
            <div className="mx-4 border-t border-[#f0fdf4]" />
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-[14px] text-gray-600">仅工作日</span>
              <Toggle
                checked={settings.reminder.workdays_only}
                onChange={() =>
                  updateReminder({
                    workdays_only: !settings.reminder.workdays_only,
                  })
                }
              />
            </div>
          </>
        )}
      </div>

      {/* Data Stats */}
      <div className="bg-white rounded-2xl border border-[#d8f3dc] shadow-sm mb-3 p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center shrink-0">
            <Database size={18} className="text-green-600" />
          </div>
          <div className="text-[15px] text-gray-800">数据统计</div>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {[
            { value: recordCount, label: '日记录' },
            { value: projectCount, label: '项目' },
            { value: learningCount, label: '学习计划' },
            { value: noteCount, label: '随手记' },
          ].map(({ value, label }) => (
            <div
              key={label}
              className="text-center p-2.5 bg-[#f4faf6] rounded-xl"
            >
              <div className="text-[18px] text-[#2d6a4f]">{value}</div>
              <div className="text-[10px] text-gray-400 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Export */}
      <div className="bg-white rounded-2xl border border-[#d8f3dc] shadow-sm mb-3 p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
            <Download size={18} className="text-blue-500" />
          </div>
          <div>
            <div className="text-[15px] text-gray-800">数据导出</div>
            <div className="text-[12px] text-gray-400">
              导出全部数据为 JSON 文件
            </div>
          </div>
        </div>
        <button
          onClick={handleExport}
          className={`w-full py-3 rounded-xl text-[14px] border active:scale-[0.98] transition-all ${
            exported
              ? 'bg-[#f0fdf4] text-[#2d6a4f] border-[#b7e4c7]'
              : 'bg-blue-50 text-blue-600 border-blue-100'
          }`}
        >
          {exported ? '✓ 已成功导出' : '导出所有数据'}
        </button>
      </div>

      {/* Privacy */}
      <div className="bg-white rounded-2xl border border-[#d8f3dc] shadow-sm mb-3 p-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#f0fdf4] flex items-center justify-center shrink-0">
            <Shield size={18} className="text-[#40916c]" />
          </div>
          <div className="flex-1">
            <div className="text-[15px] text-gray-800">数据隐私</div>
            <div className="text-[12px] text-gray-400">
              所有数据仅存储在本设备，不上传云端
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-2xl border border-red-100 shadow-sm mb-3 p-4">
        <div className="text-[13px] text-red-400 mb-3 flex items-center gap-1.5">
          <Info size={13} />
          危险操作
        </div>
        <button
          onClick={handleClear}
          className="w-full py-3 rounded-xl bg-red-50 text-red-500 text-[14px] border border-red-100 active:scale-[0.98] transition-all"
        >
          清除所有数据
        </button>
      </div>

      {/* Footer */}
      <div className="text-center mt-6 pb-2">
        <div className="text-[13px] text-[#40916c]">🌿 Happy Worker</div>
        <div className="text-[11px] text-gray-300 mt-0.5">
          v1.0.0 · 数据本地存储
        </div>
      </div>
      </div>
    </div>
  );
}
