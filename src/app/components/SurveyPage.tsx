import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, ArrowRight, Check, Plus, X } from 'lucide-react';
import {
  getProjects,
  getLearningPlans,
  saveDailyRecord,
  genId,
  addProject,
  FEELING_MAP,
  type Project,
  type LearningPlan,
  type DailyRecord,
  type ProjectRecord,
} from '../store';

const TOTAL_STEPS = 4;

const STEP_TITLES = [
  '项目工作记录',
  '协调沟通记录',
  '学习记录',
  '工作感受',
];
const STEP_DESCS = [
  '请选择今日参与的项目',
  '记录今天的非项目沟通工作',
  '今天在哪个长线项目中有了学习进展？',
  '请选择最符合今天感受的选项',
];

export function SurveyPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [projects, setProjects] = useState<Project[]>([]);
  const [learningPlans, setLearningPlans] = useState<LearningPlan[]>([]);

  // Step 1
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [projectDetails, setProjectDetails] = useState<
    Record<string, { content: string; progress: number; output: string }>
  >({});
  const [currentProjectIdx, setCurrentProjectIdx] = useState(-1);
  const [newProjectName, setNewProjectName] = useState('');
  const [showAddProject, setShowAddProject] = useState(false);

  // Step 2
  const [coordWork, setCoordWork] = useState('');
  const [wasteTime, setWasteTime] = useState('无');

  // Step 3
  const [selectedLearning, setSelectedLearning] = useState('');
  const [learningContent, setLearningContent] = useState('');
  const [noLearning, setNoLearning] = useState(false);

  // Step 4
  const [feeling, setFeeling] = useState<string>('');

  useEffect(() => {
    setProjects(getProjects().filter((p) => p.status === 'active'));
    setLearningPlans(getLearningPlans().filter((l) => l.status === 'active'));
  }, []);

  const toggleProject = (id: string) => {
    setSelectedProjects((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleAddProject = () => {
    if (!newProjectName.trim()) return;
    const newProj: Project = {
      id: genId(),
      name: newProjectName.trim(),
      description: '',
      status: 'active',
      start_date: new Date().toISOString().split('T')[0],
      planned_end_date: '',
      actual_end_date: null,
      current_progress: 0,
      created_at: new Date().toISOString(),
    };
    addProject(newProj);
    setProjects((prev) => [...prev, newProj]);
    setSelectedProjects((prev) => [...prev, newProj.id]);
    setNewProjectName('');
    setShowAddProject(false);
  };

  const handleSubmit = () => {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];

    const projectRecords: ProjectRecord[] = selectedProjects.map((pid) => {
      const proj = projects.find((p) => p.id === pid)!;
      const detail = projectDetails[pid] || {
        content: '',
        progress: proj?.current_progress || 0,
        output: '',
      };
      return {
        project_id: pid,
        project_name: proj.name,
        content: detail.content,
        progress: detail.progress,
        progress_delta: detail.progress - (proj.current_progress || 0),
        output: detail.output,
      };
    });

    const record: DailyRecord = {
      id: `daily_${dateStr}`,
      date: dateStr,
      timestamp: today.getTime(),
      projects: projectRecords,
      communication: {
        coordination_work: coordWork,
        waste_time: wasteTime,
      },
      learning: noLearning
        ? null
        : selectedLearning
        ? {
            learning_id: selectedLearning,
            learning_name:
              learningPlans.find((l) => l.id === selectedLearning)?.name || '',
            content: learningContent,
          }
        : null,
      tomorrow_goal: '',
      work_feeling: feeling as DailyRecord['work_feeling'],
      completed_at: new Date().toISOString(),
    };

    saveDailyRecord(record);
    navigate('/');
  };

  const goNext = () => {
    if (step === 1 && currentProjectIdx === -1 && selectedProjects.length > 0) {
      setCurrentProjectIdx(0);
      return;
    }
    if (
      step === 1 &&
      currentProjectIdx >= 0 &&
      currentProjectIdx < selectedProjects.length - 1
    ) {
      setCurrentProjectIdx((prev) => prev + 1);
      return;
    }
    if (step < TOTAL_STEPS) {
      setStep((prev) => prev + 1);
      setCurrentProjectIdx(-1);
    }
  };

  const goBack = () => {
    if (step === 1 && currentProjectIdx > 0) {
      setCurrentProjectIdx((prev) => prev - 1);
      return;
    }
    if (step === 1 && currentProjectIdx === 0) {
      setCurrentProjectIdx(-1);
      return;
    }
    if (step > 1) {
      setStep((prev) => prev - 1);
    } else {
      navigate('/');
    }
  };

  const updateProjectDetail = (
    pid: string,
    field: string,
    value: string | number
  ) => {
    setProjectDetails((prev) => ({
      ...prev,
      [pid]: { ...(prev[pid] || {}), [field]: value },
    }));
  };

  const feelings = [
    { key: 'fulfilled', desc: '做了有意义且有挑战性的工作' },
    { key: 'okay', desc: '按计划完成了工作' },
    { key: 'average', desc: '有些任务没完成' },
    { key: 'poor', desc: '可能要求过高，或有待改进' },
  ];

  const wasteOptions = ['无', '0-30分钟', '30-60分钟', '1-2小时', '2小时以上'];

  const getButtonText = () => {
    // Step 1, project selection screen
    if (step === 1 && currentProjectIdx === -1) {
      if (selectedProjects.length > 0) {
        return `已选 ${selectedProjects.length} 个项目，继续`;
      }
      return '跳过，直接继续';
    }
    // Step 1, project detail screens
    if (step === 1 && currentProjectIdx >= 0) {
      if (currentProjectIdx < selectedProjects.length - 1) {
        return `项目 ${currentProjectIdx + 1}/${selectedProjects.length}，继续`;
      }
      return '下一步';
    }
    // Other steps
    return '下一步';
  };

  const stepTitle =
    step === 1 && currentProjectIdx >= 0
      ? projects.find((p) => p.id === selectedProjects[currentProjectIdx])
          ?.name || STEP_TITLES[0]
      : STEP_TITLES[step - 1];

  return (
    <div className="flex flex-col min-h-screen bg-[#f4faf6]">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#2d6a4f] to-[#52b788] text-white px-4 pt-4 pb-5">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={goBack}
            className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex-1">
            <div className="text-[16px] text-white">{stepTitle}</div>
            <div className="text-[12px] text-white/60">
              步骤 {step}/{TOTAL_STEPS}
              {step === 1 &&
                currentProjectIdx >= 0 &&
                ` · 项目 ${currentProjectIdx + 1}/${selectedProjects.length}`}
            </div>
          </div>
        </div>
        {/* Progress bar */}
        <div className="flex gap-1.5">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all ${
                i < step ? 'bg-white' : 'bg-white/25'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-5 overflow-y-auto pb-28">
        {/* Step 1a: Project selection */}
        {step === 1 && currentProjectIdx === -1 && (
          <div>
            <p className="text-gray-400 text-[13px] mb-4">{STEP_DESCS[0]}</p>
            <div className="space-y-2">
              {projects.map((proj) => {
                const selected = selectedProjects.includes(proj.id);
                return (
                  <button
                    key={proj.id}
                    onClick={() => toggleProject(proj.id)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-3 ${
                      selected
                        ? 'border-[#2d6a4f] bg-[#f0fdf4]'
                        : 'border-gray-100 bg-white'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                        selected
                          ? 'bg-[#2d6a4f] border-[#2d6a4f]'
                          : 'border-gray-300'
                      }`}
                    >
                      {selected && <Check size={14} className="text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[15px] text-gray-800">{proj.name}</div>
                      {proj.description && (
                        <div className="text-[12px] text-gray-400 truncate">
                          {proj.description}
                        </div>
                      )}
                    </div>
                    <div className="shrink-0 text-[12px] text-gray-400">
                      {proj.current_progress}%
                    </div>
                  </button>
                );
              })}
            </div>

            {showAddProject ? (
              <div className="mt-3 flex gap-2">
                <input
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="输入项目名称"
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-3 bg-white text-[14px] outline-none focus:border-[#2d6a4f]"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleAddProject()}
                />
                <button
                  onClick={handleAddProject}
                  className="bg-[#2d6a4f] text-white px-4 rounded-xl"
                >
                  <Check size={18} />
                </button>
                <button
                  onClick={() => {
                    setShowAddProject(false);
                    setNewProjectName('');
                  }}
                  className="text-gray-400 px-2"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAddProject(true)}
                className="mt-3 flex items-center gap-2 text-[#2d6a4f] text-[13px] px-1 py-2"
              >
                <Plus size={15} />
                添加新项目
              </button>
            )}
          </div>
        )}

        {/* Step 1b: Project detail */}
        {step === 1 &&
          currentProjectIdx >= 0 &&
          (() => {
            const pid = selectedProjects[currentProjectIdx];
            const proj = projects.find((p) => p.id === pid);
            const detail = projectDetails[pid] || {
              content: '',
              progress: proj?.current_progress || 0,
              output: '',
            };
            return (
              <div>
                <p className="text-gray-400 text-[13px] mb-5">
                  详细记录在该项目上的工作情况
                </p>
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc]">
                    <label className="text-[13px] text-gray-500 mb-2 block">
                      做了哪些内容？
                    </label>
                    <textarea
                      value={detail.content}
                      onChange={(e) =>
                        updateProjectDetail(pid, 'content', e.target.value)
                      }
                      className="w-full bg-[#f4faf6] rounded-xl px-3 py-3 text-[14px] min-h-[90px] resize-none outline-none border border-[#d8f3dc] focus:border-[#40916c]"
                      placeholder="描述今天在这个项目上做的工作..."
                    />
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc]">
                    <label className="text-[13px] text-gray-500 mb-3 block">
                      当前进度
                      <span className="text-[#2d6a4f] ml-2 text-[15px]">
                        {detail.progress}%
                      </span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={detail.progress}
                      onChange={(e) =>
                        updateProjectDetail(
                          pid,
                          'progress',
                          Number(e.target.value)
                        )
                      }
                      className="w-full accent-[#2d6a4f]"
                    />
                    <div className="flex justify-between text-[11px] text-gray-400 mt-1">
                      <span>0%</span>
                      <span>50%</span>
                      <span>100%</span>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc]">
                    <label className="text-[13px] text-gray-500 mb-2 block">
                      实际产出
                    </label>
                    <textarea
                      value={detail.output}
                      onChange={(e) =>
                        updateProjectDetail(pid, 'output', e.target.value)
                      }
                      className="w-full bg-[#f4faf6] rounded-xl px-3 py-3 text-[14px] min-h-[70px] resize-none outline-none border border-[#d8f3dc] focus:border-[#40916c]"
                      placeholder="具体的产出成果..."
                    />
                  </div>
                </div>
              </div>
            );
          })()}

        {/* Step 2: Communication */}
        {step === 2 && (
          <div>
            <p className="text-gray-400 text-[13px] mb-5">{STEP_DESCS[1]}</p>
            <div className="space-y-4">
              <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc]">
                <label className="text-[13px] text-gray-500 mb-2 block">
                  今天的非项目协调沟通
                </label>
                <textarea
                  value={coordWork}
                  onChange={(e) => setCoordWork(e.target.value)}
                  className="w-full bg-[#f4faf6] rounded-xl px-3 py-3 text-[14px] min-h-[100px] resize-none outline-none border border-[#d8f3dc] focus:border-[#40916c]"
                  placeholder="例如：参加跨部门会议、协调资源..."
                />
              </div>

              <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc]">
                <label className="text-[13px] text-gray-500 mb-3 block">
                  因沟通不当浪费的时间
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {wasteOptions.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setWasteTime(opt)}
                      className={`p-3 rounded-xl border-2 text-[13px] transition-all ${
                        wasteTime === opt
                          ? 'border-[#2d6a4f] bg-[#f0fdf4] text-[#2d6a4f]'
                          : 'border-gray-100 bg-gray-50 text-gray-600'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Learning */}
        {step === 3 && (
          <div>
            <p className="text-gray-400 text-[13px] mb-5">{STEP_DESCS[2]}</p>

            {!noLearning && (
              <div className="space-y-4 mb-4">
                <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc]">
                  <label className="text-[13px] text-gray-500 mb-2 block">
                    选择学习项目
                  </label>
                  <div className="space-y-2">
                    {learningPlans.map((lp) => (
                      <button
                        key={lp.id}
                        onClick={() => setSelectedLearning(lp.id)}
                        className={`w-full p-3 rounded-xl border-2 text-left transition-all ${
                          selectedLearning === lp.id
                            ? 'border-[#2d6a4f] bg-[#f0fdf4]'
                            : 'border-gray-100 bg-gray-50'
                        }`}
                      >
                        <div className="text-[14px] text-gray-800">{lp.name}</div>
                        <div className="text-[12px] text-gray-400">
                          {lp.target_goal}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedLearning && (
                  <div className="bg-white rounded-2xl p-4 border border-[#d8f3dc]">
                    <label className="text-[13px] text-gray-500 mb-2 block">
                      具体学习内容
                    </label>
                    <textarea
                      value={learningContent}
                      onChange={(e) => setLearningContent(e.target.value)}
                      className="w-full bg-[#f4faf6] rounded-xl px-3 py-3 text-[14px] min-h-[100px] resize-none outline-none border border-[#d8f3dc] focus:border-[#40916c]"
                      placeholder="今天学了什么？有哪些收获？"
                    />
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => {
                setNoLearning(!noLearning);
                if (!noLearning) {
                  setSelectedLearning('');
                  setLearningContent('');
                }
              }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all w-full ${
                noLearning
                  ? 'border-orange-200 bg-orange-50 text-orange-600'
                  : 'border-gray-100 bg-white text-gray-500'
              }`}
            >
              <div
                className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${
                  noLearning
                    ? 'bg-orange-400 border-orange-400'
                    : 'border-gray-300'
                }`}
              >
                {noLearning && <Check size={13} className="text-white" />}
              </div>
              <span className="text-[14px]">今日无学习记录</span>
            </button>
          </div>
        )}

        {/* Step 4: Feeling */}
        {step === 4 && (
          <div>
            <p className="text-gray-400 text-[13px] mb-5">{STEP_DESCS[3]}</p>
            <div className="space-y-3">
              {feelings.map((f) => {
                const meta = FEELING_MAP[f.key];
                return (
                  <button
                    key={f.key}
                    onClick={() => setFeeling(f.key)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-4 ${
                      feeling === f.key
                        ? 'border-[#2d6a4f] bg-[#f0fdf4]'
                        : 'border-gray-100 bg-white'
                    }`}
                  >
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-[28px] shrink-0"
                      style={{ backgroundColor: `${meta.color}15` }}
                    >
                      {meta.emoji}
                    </div>
                    <div>
                      <div
                        className="text-[16px] mb-0.5"
                        style={{ color: meta.color }}
                      >
                        {meta.label}
                      </div>
                      <div className="text-[12px] text-gray-400">{f.desc}</div>
                    </div>
                    {feeling === f.key && (
                      <div className="ml-auto w-6 h-6 rounded-full bg-[#2d6a4f] flex items-center justify-center">
                        <Check size={14} className="text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-4 bg-white/90 backdrop-blur-sm border-t border-[#d8f3dc]">
        {step === 4 ? (
          <button
            onClick={handleSubmit}
            disabled={!feeling}
            className={`w-full py-4 rounded-2xl text-white text-[16px] transition-all flex items-center justify-center gap-2 ${
              feeling
                ? 'bg-gradient-to-r from-[#2d6a4f] to-[#52b788] active:scale-[0.98] shadow-lg shadow-green-200'
                : 'bg-gray-200 text-gray-400'
            }`}
          >
            提交今日复盘 ✨
          </button>
        ) : (
          <button
            onClick={goNext}
            className="w-full py-4 rounded-2xl bg-[#2d6a4f] text-white text-[16px] flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-lg shadow-green-200"
          >
            {getButtonText()}
            <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
