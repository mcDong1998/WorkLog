import { useState, useEffect } from 'react';
import {
  Plus,
  ChevronRight,
  X,
  Check,
  Trash2,
  ArrowLeft,
  Calendar,
  TrendingUp,
  Pencil,
} from 'lucide-react';
import {
  getProjects,
  addProject,
  updateProject,
  deleteProject,
  getDailyRecords,
  genId,
  type Project,
  type DailyRecord,
} from '../store';

const STATUS_COLORS: Record<string, string> = {
  active: '#2d6a4f',
  completed: '#22c55e',
  paused: '#eab308',
};

const STATUS_LABELS: Record<string, string> = {
  active: '进行中',
  completed: '已完成',
  paused: '已暂停',
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className="text-[11px] px-2.5 py-0.5 rounded-full text-white"
      style={{ backgroundColor: STATUS_COLORS[status] }}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

function ProjectDetail({
  proj,
  records,
  onBack,
  onComplete,
  onDelete,
  onUpdate,
}: {
  proj: Project;
  records: DailyRecord[];
  onBack: () => void;
  onComplete: (p: Project) => void;
  onDelete: (id: string) => void;
  onUpdate: (p: Project) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(proj.name);
  const [editEndDate, setEditEndDate] = useState(proj.planned_end_date || '');

  const projectRecords = records
    .filter((r) => r.projects.some((p) => p.project_id === proj.id))
    .sort((a, b) => b.date.localeCompare(a.date));

  const startDate = new Date(proj.start_date);
  const endDate = proj.planned_end_date
    ? new Date(proj.planned_end_date)
    : new Date();
  const totalDays = Math.max(
    1,
    Math.ceil((endDate.getTime() - startDate.getTime()) / 86400000)
  );
  const elapsedDays = Math.ceil(
    (Date.now() - startDate.getTime()) / 86400000
  );
  const timeProgress = Math.min(
    100,
    Math.round((elapsedDays / totalDays) * 100)
  );
  const isAhead = proj.current_progress >= timeProgress;

  const handleSaveEdit = () => {
    if (!editName.trim()) return;
    onUpdate({
      ...proj,
      name: editName.trim(),
      planned_end_date: editEndDate,
    });
    setIsEditing(false);
  };

  return (
    <div className="px-4 py-5">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-[#2d6a4f] mb-4 text-[14px]"
      >
        <ArrowLeft size={16} />
        返回列表
      </button>

      <div className="flex items-start justify-between mb-4">
        {isEditing ? (
          <div className="flex-1 mr-3">
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[18px] text-gray-800 mb-2 outline-none focus:border-[#2d6a4f]"
              placeholder="项目名称"
            />
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-gray-400">预计完成：</span>
              <input
                type="date"
                value={editEndDate}
                onChange={(e) => setEditEndDate(e.target.value)}
                className="border border-gray-200 rounded-lg px-2 py-1 text-[12px] outline-none focus:border-[#2d6a4f]"
              />
            </div>
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleSaveEdit}
                disabled={!editName.trim()}
                className="py-1.5 px-3 bg-[#2d6a4f] text-white rounded-lg text-[12px] disabled:bg-gray-200"
              >
                保存
              </button>
              <button
                onClick={() => { setIsEditing(false); setEditName(proj.name); setEditEndDate(proj.planned_end_date || ''); }}
                className="py-1.5 px-3 border border-gray-200 text-gray-500 rounded-lg text-[12px]"
              >
                取消
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-w-0 mr-3">
            <h2 className="text-[20px] text-gray-900">{proj.name}</h2>
            {proj.description && (
              <p className="text-gray-400 text-[13px] mt-0.5">{proj.description}</p>
            )}
          </div>
        )}
        <div className="flex items-center gap-2">
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="p-1.5 text-gray-400 hover:text-[#2d6a4f]"
            >
              <Pencil size={16} />
            </button>
          )}
          <StatusBadge status={proj.status} />
        </div>
      </div>

      {/* Progress Card */}
      <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc] shadow-sm mb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[13px] text-gray-500">完成进度</span>
          <span className="text-[#2d6a4f] text-[18px]">
            {proj.current_progress}%
          </span>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-4">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${proj.current_progress}%`,
              backgroundColor: STATUS_COLORS[proj.status],
            }}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: '开始日期', value: proj.start_date },
            { label: '预计完成', value: proj.planned_end_date || '未设置' },
            { label: '实际完成', value: proj.actual_end_date || '—' },
            { label: '时间进度', value: `${timeProgress}%` },
          ].map(({ label, value }) => (
            <div key={label} className="bg-[#f4faf6] rounded-xl p-3">
              <div className="text-[11px] text-gray-400 mb-0.5">{label}</div>
              <div className="text-[13px] text-gray-700">{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Timeline */}
      {proj.planned_end_date && (
        <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc] shadow-sm mb-3">
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={14} className="text-gray-400" />
            <h3 className="text-[14px] text-gray-600">时间线</h3>
          </div>
          <div className="relative">
            <div className="h-7 bg-gray-100 rounded-lg overflow-hidden relative">
              <div
                className="h-full rounded-lg absolute left-0 top-0 transition-all"
                style={{
                  width: `${proj.current_progress}%`,
                  backgroundColor: '#2d6a4f20',
                  border: '1px solid #2d6a4f40',
                }}
              />
              <div
                className="h-full rounded-lg absolute left-0 top-0 transition-all"
                style={{
                  width: `${timeProgress}%`,
                  background: isAhead
                    ? 'rgba(34,197,94,0.2)'
                    : 'rgba(239,68,68,0.2)',
                }}
              />
              <div
                className="absolute top-0 bottom-0 w-0.5"
                style={{
                  left: `${Math.min(timeProgress, 100)}%`,
                  backgroundColor: isAhead ? '#22c55e' : '#ef4444',
                }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-gray-400 mt-1.5">
              <span>{proj.start_date.slice(5)}</span>
              <span className={isAhead ? 'text-green-500' : 'text-red-400'}>
                今天
              </span>
              <span>{proj.planned_end_date.slice(5)}</span>
            </div>
            <div className="mt-2 text-[12px]">
              {timeProgress > proj.current_progress ? (
                <span className="text-red-500">
                  ⚠ 进度落后 {timeProgress - proj.current_progress}%
                </span>
              ) : (
                <span className="text-[#40916c]">
                  ✓ 进度领先 {proj.current_progress - timeProgress}%
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Daily records */}
      <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc] shadow-sm mb-4">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={14} className="text-gray-400" />
          <h3 className="text-[14px] text-gray-600">每日进度记录</h3>
        </div>
        {projectRecords.length === 0 ? (
          <p className="text-gray-300 text-[13px] text-center py-4">暂无记录</p>
        ) : (
          <div className="space-y-3">
            {projectRecords.slice(0, 10).map((r) => {
              const pr = r.projects.find((p) => p.project_id === proj.id);
              return (
                <div key={r.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-[#2d6a4f] mt-1.5 shrink-0" />
                    <div className="flex-1 w-0.5 bg-[#d8f3dc] mt-1" />
                  </div>
                  <div className="flex-1 pb-2">
                    <div className="text-[11px] text-gray-400 mb-0.5">{r.date}</div>
                    <div className="text-[13px] text-gray-700">
                      {pr?.content || '—'}
                    </div>
                    <div className="text-[11px] text-[#40916c] mt-0.5">
                      进度 {pr?.progress}%
                      {(pr?.progress_delta || 0) > 0 && (
                        <span className="text-green-500 ml-1">
                          +{pr?.progress_delta}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={() => onComplete(proj)}
          className="flex-1 py-3.5 rounded-2xl bg-[#f0fdf4] text-[#2d6a4f] text-[14px] border border-[#b7e4c7] active:scale-[0.98] transition-all"
        >
          {proj.status === 'completed' ? '重新开启' : '标记完成 ✓'}
        </button>
        <button
          onClick={() => onDelete(proj.id)}
          className="py-3.5 px-5 rounded-2xl bg-red-50 text-red-400 text-[14px] border border-red-100 active:scale-[0.98] transition-all"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [records, setRecords] = useState<DailyRecord[]>([]);

  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newEnd, setNewEnd] = useState('');

  useEffect(() => {
    setProjects(getProjects());
    setRecords(getDailyRecords());
  }, []);

  const refresh = () => {
    setProjects(getProjects());
    setRecords(getDailyRecords());
  };

  const handleAdd = () => {
    if (!newName.trim()) return;
    const proj: Project = {
      id: genId(),
      name: newName.trim(),
      description: newDesc.trim(),
      status: 'active',
      start_date: new Date().toISOString().split('T')[0],
      planned_end_date: newEnd,
      actual_end_date: null,
      current_progress: 0,
      created_at: new Date().toISOString(),
    };
    addProject(proj);
    setNewName('');
    setNewDesc('');
    setNewEnd('');
    setShowAdd(false);
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteProject(id);
    refresh();
    setSelectedProject(null);
  };

  const handleComplete = (proj: Project) => {
    updateProject({
      ...proj,
      status: proj.status === 'completed' ? 'active' : 'completed',
      current_progress:
        proj.status === 'completed' ? proj.current_progress : 100,
      actual_end_date:
        proj.status === 'completed'
          ? null
          : new Date().toISOString().split('T')[0],
    });
    refresh();
  };

  if (selectedProject) {
    const proj = projects.find((p) => p.id === selectedProject);
    if (!proj) {
      setSelectedProject(null);
      return null;
    }
    return (
      <ProjectDetail
        proj={proj}
        records={records}
        onBack={() => setSelectedProject(null)}
        onComplete={(p) => {
          handleComplete(p);
        }}
        onDelete={(id) => handleDelete(id)}
        onUpdate={(p) => {
          updateProject(p);
          refresh();
        }}
      />
    );
  }

  const active = projects.filter((p) => p.status === 'active');
  const others = projects.filter((p) => p.status !== 'active');

  return (
    <div className="min-h-full">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 max-w-[430px] mx-auto bg-[#f4faf6] px-4 pt-5 pb-3 z-40">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[20px] text-gray-900">项目进度</h2>
            <p className="text-gray-400 text-[13px]">管理和跟踪项目进展</p>
          </div>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="w-9 h-9 rounded-full bg-[#2d6a4f] text-white flex items-center justify-center shadow-lg shadow-green-200 active:scale-90 transition-all"
          >
            {showAdd ? <X size={18} /> : <Plus size={18} />}
          </button>
        </div>
      </div>

      {/* Content with top padding */}
      <div className="px-4 pt-32">

      {/* Add form */}
      {showAdd && (
        <div className="bg-white rounded-2xl p-4 border border-[#b7e4c7] mb-4 shadow-sm">
          <h3 className="text-[15px] text-gray-800 mb-3">添加新项目</h3>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="项目名称 *"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-[#f4faf6] text-[14px] mb-2.5 outline-none focus:border-[#2d6a4f]"
          />
          <input
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="项目描述（可选）"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-[#f4faf6] text-[14px] mb-2.5 outline-none focus:border-[#2d6a4f]"
          />
          <input
            type="date"
            value={newEnd}
            onChange={(e) => setNewEnd(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-[#f4faf6] text-[14px] mb-3 outline-none focus:border-[#2d6a4f]"
          />
          <button
            onClick={handleAdd}
            disabled={!newName.trim()}
            className="w-full py-3 rounded-xl bg-[#2d6a4f] text-white text-[14px] flex items-center justify-center gap-1.5 disabled:bg-gray-200 disabled:text-gray-400 active:scale-[0.98] transition-all"
          >
            <Check size={16} />
            确认添加
          </button>
        </div>
      )}

      {/* Active projects */}
      {active.length > 0 && (
        <div className="mb-4">
          <div className="text-[12px] text-gray-400 mb-2 px-1">
            进行中 ({active.length})
          </div>
          <div className="space-y-2.5">
            {active.map((proj) => (
              <button
                key={proj.id}
                onClick={() => setSelectedProject(proj.id)}
                className="w-full bg-white rounded-2xl p-4 border border-[#d8f3dc] shadow-sm text-left active:scale-[0.99] transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="text-[15px] text-gray-800">{proj.name}</div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={proj.status} />
                    <ChevronRight size={16} className="text-gray-300" />
                  </div>
                </div>
                {proj.description && (
                  <p className="text-gray-400 text-[12px] mb-2.5 truncate">
                    {proj.description}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${proj.current_progress}%`,
                        backgroundColor: STATUS_COLORS[proj.status],
                      }}
                    />
                  </div>
                  <span className="text-[12px] text-gray-500 shrink-0">
                    {proj.current_progress}%
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Other projects */}
      {others.length > 0 && (
        <div className="mb-4">
          <div className="text-[12px] text-gray-400 mb-2 px-1">
            其他 ({others.length})
          </div>
          <div className="space-y-2.5 opacity-70">
            {others.map((proj) => (
              <button
                key={proj.id}
                onClick={() => setSelectedProject(proj.id)}
                className="w-full bg-white rounded-2xl p-4 border border-[#d8f3dc] shadow-sm text-left active:scale-[0.99] transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="text-[15px] text-gray-600">{proj.name}</div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={proj.status} />
                    <ChevronRight size={16} className="text-gray-300" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${proj.current_progress}%`,
                        backgroundColor: STATUS_COLORS[proj.status],
                      }}
                    />
                  </div>
                  <span className="text-[12px] text-gray-400 shrink-0">
                    {proj.current_progress}%
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {projects.length === 0 && !showAdd && (
        <div className="text-center py-16 text-gray-300">
          <div className="text-[40px] mb-2">📁</div>
          <div className="text-[14px]">还没有项目</div>
          <div className="text-[12px] mt-1">点击右上角添加</div>
        </div>
      )}

      {!showAdd && (
        <button
          onClick={() => setShowAdd(true)}
          className="w-full py-3 rounded-2xl border-2 border-dashed border-[#b7e4c7] text-[#40916c] text-[13px] flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all"
        >
          <Plus size={15} />
          添加新项目
        </button>
      )}
      </div>
    </div>
  );
}
