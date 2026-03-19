import { useState, useEffect } from 'react';
import { Plus, X, Check, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import {
  getLearningPlans,
  addLearningPlan,
  updateLearningPlan,
  deleteLearningPlan,
  addLearningTask,
  updateLearningTask,
  deleteLearningTask,
  getDailyRecords,
  genId,
  type LearningPlan,
  type LearningTask,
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

export function LearningPage() {
  const [plans, setPlans] = useState<LearningPlan[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGoal, setNewGoal] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setPlans(getLearningPlans());
  }, []);

  const refresh = () => setPlans(getLearningPlans());

  const handleAdd = () => {
    if (!newName.trim()) return;
    const plan: LearningPlan = {
      id: genId(),
      name: newName.trim(),
      description: newDesc.trim(),
      status: 'active',
      start_date: new Date().toISOString().split('T')[0],
      target_goal: newGoal.trim(),
      current_progress: 0,
      created_at: new Date().toISOString(),
      tasks: [],
    };
    addLearningPlan(plan);
    setNewName('');
    setNewGoal('');
    setNewDesc('');
    setShowAdd(false);
    refresh();
  };

  const handleComplete = (plan: LearningPlan) => {
    updateLearningPlan({
      ...plan,
      status: plan.status === 'completed' ? 'active' : 'completed',
      current_progress:
        plan.status === 'completed' ? plan.current_progress : 100,
    });
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteLearningPlan(id);
    refresh();
    if (expandedId === id) setExpandedId(null);
  };

  const allRecords = getDailyRecords();

  const getLearningRecords = (planId: string) =>
    allRecords
      .filter((r) => r.learning?.learning_id === planId)
      .sort((a, b) => b.date.localeCompare(a.date));

  const active = plans.filter((p) => p.status === 'active');
  const others = plans.filter((p) => p.status !== 'active');

  const PlanCard = ({ plan }: { plan: LearningPlan }) => {
    const expanded = expandedId === plan.id;
    const learningRecords = expanded ? getLearningRecords(plan.id) : [];
    const [showAddTask, setShowAddTask] = useState(false);
    const [newTaskContent, setNewTaskContent] = useState('');

    const handleAddTask = () => {
      if (!newTaskContent.trim()) return;
      const task: LearningTask = {
        id: genId(),
        content: newTaskContent.trim(),
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      addLearningTask(plan.id, task);
      setNewTaskContent('');
      setShowAddTask(false);
      refresh();
    };

    const handleToggleTask = (task: LearningTask) => {
      updateLearningTask(plan.id, {
        ...task,
        status: task.status === 'completed' ? 'pending' : 'completed',
      });
      refresh();
    };

    const handleDeleteTask = (taskId: string) => {
      deleteLearningTask(plan.id, taskId);
      refresh();
    };

    const tasks = plan.tasks || [];
    const completedTasks = tasks.filter((t) => t.status === 'completed').length;

    return (
      <div
        className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all ${
          expanded ? 'border-[#2d6a4f]/20' : 'border-[#d8f3dc]'
        }`}
      >
        <button
          onClick={() => setExpandedId(expanded ? null : plan.id)}
          className="w-full p-4 text-left"
        >
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0 mr-3">
              <div className="text-[15px] text-gray-800">{plan.name}</div>
              {plan.target_goal && (
                <div className="text-[12px] text-gray-400 mt-0.5 truncate">
                  目标：{plan.target_goal}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className="text-[11px] px-2 py-0.5 rounded-full text-white"
                style={{ backgroundColor: STATUS_COLORS[plan.status] }}
              >
                {STATUS_LABELS[plan.status]}
              </span>
              {expanded ? (
                <ChevronUp size={16} className="text-gray-300" />
              ) : (
                <ChevronDown size={16} className="text-gray-300" />
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${plan.current_progress}%`,
                  backgroundColor: STATUS_COLORS[plan.status],
                }}
              />
            </div>
            <span className="text-[12px] text-gray-500 shrink-0">
              {plan.current_progress}%
            </span>
          </div>
        </button>

        {expanded && (
          <div className="px-4 pb-4 border-t border-[#f0fdf4]">
            <div className="py-3 flex gap-4">
              <div>
                <div className="text-[11px] text-gray-400">开始日期</div>
                <div className="text-[13px] text-gray-700">{plan.start_date}</div>
              </div>
              {plan.description && (
                <div>
                  <div className="text-[11px] text-gray-400">描述</div>
                  <div className="text-[13px] text-gray-700">
                    {plan.description}
                  </div>
                </div>
              )}
            </div>

            {learningRecords.length > 0 ? (
              <div className="mb-3">
                <div className="text-[12px] text-gray-400 mb-2">
                  学习记录（{learningRecords.length} 条）
                </div>
                <div className="space-y-2">
                  {learningRecords.slice(0, 5).map((r) => (
                    <div key={r.id} className="flex gap-2.5 text-[12px]">
                      <div className="flex flex-col items-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#2d6a4f] mt-1.5 shrink-0" />
                        <div className="flex-1 w-px bg-[#d8f3dc] mt-1" />
                      </div>
                      <div className="flex-1 pb-1.5">
                        <span className="text-gray-400">{r.date} · </span>
                        <span className="text-gray-600">
                          {r.learning?.content || '—'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-[12px] text-gray-300 text-center py-3 mb-3">
                暂无学习记录
              </div>
            )}

            {/* Learning Tasks Section */}
            <div className="mt-4 pt-4 border-t border-[#f0fdf4]">
              <div className="flex items-center justify-between mb-3">
                <div className="text-[12px] text-gray-400">
                  学习任务 {tasks.length > 0 && `(${completedTasks}/${tasks.length})`}
                </div>
                <button
                  onClick={() => setShowAddTask(!showAddTask)}
                  className="text-[#2d6a4f] text-[12px] flex items-center gap-1"
                >
                  <Plus size={12} />
                  添加任务
                </button>
              </div>

              {showAddTask && (
                <div className="flex gap-2 mb-3">
                  <input
                    value={newTaskContent}
                    onChange={(e) => setNewTaskContent(e.target.value)}
                    placeholder="输入任务内容..."
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 bg-[#f4faf6] text-[12px] outline-none focus:border-[#2d6a4f]"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                  />
                  <button
                    onClick={handleAddTask}
                    disabled={!newTaskContent.trim()}
                    className="px-3 py-2 bg-[#2d6a4f] text-white rounded-lg text-[12px] disabled:bg-gray-200"
                  >
                    <Check size={12} />
                  </button>
                  <button
                    onClick={() => { setShowAddTask(false); setNewTaskContent(''); }}
                    className="px-2 py-2 text-gray-400"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}

              {tasks.length > 0 ? (
                <div className="space-y-2">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-2 p-2 bg-[#f4faf6] rounded-lg"
                    >
                      <button
                        onClick={() => handleToggleTask(task)}
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          task.status === 'completed'
                            ? 'bg-[#2d6a4f] border-[#2d6a4f]'
                            : 'border-gray-300'
                        }`}
                      >
                        {task.status === 'completed' && <Check size={10} className="text-white" />}
                      </button>
                      <span
                        className={`flex-1 text-[12px] ${
                          task.status === 'completed' ? 'text-gray-400 line-through' : 'text-gray-700'
                        }`}
                      >
                        {task.content}
                      </span>
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="text-gray-300 hover:text-red-400"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-[11px] text-gray-300 text-center py-2">
                  暂无任务，点击添加
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => handleComplete(plan)}
                className="flex-1 py-2.5 rounded-xl bg-[#f0fdf4] text-[#2d6a4f] text-[13px] border border-[#b7e4c7] active:scale-[0.98] transition-all"
              >
                {plan.status === 'completed' ? '重新开启' : '标记完成 ✓'}
              </button>
              <button
                onClick={() => handleDelete(plan.id)}
                className="py-2.5 px-4 rounded-xl bg-red-50 text-red-400 border border-red-100 active:scale-[0.98] transition-all"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-full">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 max-w-[430px] mx-auto bg-[#f4faf6] px-4 pt-5 pb-3 z-40">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[20px] text-gray-900">学习进度</h2>
            <p className="text-gray-400 text-[13px]">长线学习计划管理</p>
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
        <div className="bg-white rounded-2xl p-4 border border-[#b7e4c7] shadow-sm mb-4">
          <h3 className="text-[15px] text-gray-800 mb-3">新建学习计划</h3>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="学习项目名称 *"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-[#f4faf6] text-[14px] mb-2.5 outline-none focus:border-[#2d6a4f]"
          />
          <input
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            placeholder="学习目标（例如：完成某本书）"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-[#f4faf6] text-[14px] mb-2.5 outline-none focus:border-[#2d6a4f]"
          />
          <input
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="描述（可选）"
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

      {/* Active plans */}
      {active.length > 0 && (
        <div className="mb-4">
          <div className="text-[12px] text-gray-400 mb-2 px-1">
            进行中 ({active.length})
          </div>
          <div className="space-y-2.5">
            {active.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
        </div>
      )}

      {/* Other plans */}
      {others.length > 0 && (
        <div className="mb-4">
          <div className="text-[12px] text-gray-400 mb-2 px-1">
            其他 ({others.length})
          </div>
          <div className="space-y-2.5 opacity-70">
            {others.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
        </div>
      )}

      {plans.length === 0 && !showAdd && (
        <div className="text-center py-16 text-gray-300">
          <div className="text-[40px] mb-2">📚</div>
          <div className="text-[14px]">还没有学习计划</div>
          <div className="text-[12px] mt-1">点击右上角开始添加</div>
        </div>
      )}

      {!showAdd && (
        <button
          onClick={() => setShowAdd(true)}
          className="w-full py-3 rounded-2xl border-2 border-dashed border-[#b7e4c7] text-[#40916c] text-[13px] flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all mt-1"
        >
          <Plus size={15} />
          添加学习计划
        </button>
      )}
      </div>
    </div>
  );
}
