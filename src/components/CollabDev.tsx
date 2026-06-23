import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Trash2, 
  FolderOpen, 
  Lock, 
  Layers, 
  Share2, 
  CheckSquare, 
  Sparkles, 
  ArrowRight,
  TrendingUp,
  FolderGit2,
  Calendar,
  AlertTriangle,
  FolderMinus,
  Settings2,
  GitBranch,
  Eye,
  MessageSquare,
  Bookmark,
  Download,
  BookOpen,
  LockKeyhole,
  CheckCircle,
  FileCode,
  Paperclip,
  Clock,
  Briefcase,
  Search
} from 'lucide-react';
import { TeamMember, ProjectWorkspace } from '../types';

interface CollabDevProps {
  currentSubTab: string;
}

// 6.1 Team structure schema
interface TeamItem {
  id: string;
  name: string;
  leader: string;
  membersCount: number;
  roleCount: Record<string, number>; // Leader, Developer, Evaluator, Viewer
  resourceCount: number; // Active Agents etc.
  storageQuota: string; // e.g. "50 GB"
  computeQuota: string; // e.g. "4 * Nvidia A100"
  createdAt: string;
}

const INITIAL_TEAMS: TeamItem[] = [
  { id: 'team-1', name: '智能客服售后研发分队', leader: '王小明', membersCount: 5, roleCount: { '负责人': 1, '开发者': 3, '测试者': 1, '访客': 0 }, resourceCount: 6, storageQuota: '30 GB', computeQuota: '2 * NV_A100 (150%配额)', createdAt: '2026-02-12' },
  { id: 'team-2', name: '金融法务与风控安全室', leader: '李华', membersCount: 3, roleCount: { '负责人': 1, '开发者': 1, '测试者': 0, '访客': 1 }, resourceCount: 3, storageQuota: '50 GB', computeQuota: '1 * NV_A100', createdAt: '2026-03-20' },
];

const INITIAL_MEMBERS: TeamMember[] = [
  { id: 'm-1', name: '王小明', email: 'xiaoming.wang@company.com', role: 'Admin', status: 'Active' },
  { id: 'm-2', name: '张强', email: 'qiang.zhang@company.com', role: 'Developer', status: 'Active' },
  { id: 'm-3', name: '李华', email: 'hua.li@company.com', role: 'Developer', status: 'Active' },
  { id: 'm-4', name: '赵颖', email: 'ying.zhao@company.com', role: 'Evaluator', status: 'Invited' },
];

export function CollabDev({ currentSubTab }: CollabDevProps) {
  const [teams, setTeams] = useState<TeamItem[]>(INITIAL_TEAMS);
  const [members, setMembers] = useState<TeamMember[]>(INITIAL_MEMBERS);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showCreateTeamModal, setShowCreateTeamModal] = useState(false);

  // Invitation forms list
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  
  // Team create forms
  const [newTeamForm, setNewTeamForm] = useState({
    name: '',
    leader: '王小明',
    storage: '20 GB',
    compute: '1 * NV_A100'
  });

  // Kanban view / Gantt view toggle switcher
  const [viewMode, setViewMode] = useState<'kanban' | 'gantt'>('kanban');

  // Task creation
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [newTaskForm, setNewTaskForm] = useState({
    title: '',
    description: '',
    type: '开发任务',
    priority: 'High' as 'High' | 'Medium' | 'Low',
    assignee: '张强',
    deadline: '2026-07-01'
  });

  // Kanban tasks
  const [kanbanTasks, setKanbanTasks] = useState([
    { id: 't-1', title: '修改 v1.4 的财务 API 呼起拦截器参数安全性', column: 'IMPLEMENTING', assign: '张强', priority: 'High', type: '安全加固', deadline: '2026-06-30' },
    { id: 't-2', title: '编写 e-commerce 退货质量检验 FAQ 新向量大文档', column: 'REVIEW', assign: '李华', priority: 'Medium', type: '知识建设', deadline: '2026-07-03' },
    { id: 't-3', title: '建立针对 Llama 基底的毒性评估 Benchmarks 数据集', column: 'COMPLETED', assign: '王小明', priority: 'High', type: '测试验证', deadline: '2026-06-21' },
    { id: 't-4', title: '建立退货金额超出500的总经理二次授权分支流', column: 'BACKLOG', assign: '李华', priority: 'Low', type: '需求规划', deadline: '2026-07-10' }
  ]);

  // Project List
  const [projectsList, setProjectsList] = useState([
    { id: 'proj-1', name: '客户极速自动退货全链路智能体系', agentsCount: 4, modelsCount: 2, datasetsCount: 3, kbCount: 2, tasksActive: 4, status: '运行中' },
    { id: 'proj-2', name: '金牌财务合规审核Agent大脑', agentsCount: 2, modelsCount: 1, datasetsCount: 1, kbCount: 1, tasksActive: 1, status: '运行中' },
    { id: 'proj-3', name: '对外商业合同法律审计助手', agentsCount: 1, modelsCount: 1, datasetsCount: 2, kbCount: 2, tasksActive: 0, status: '已归档' }
  ]);
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [newProjectForm, setNewProjectForm] = useState({ name: '' });

  // 6.4 Shared Assets database
  const [assetsList, setAssetsList] = useState([
    { id: 'ass-1', name: 'Alpaca_JSONL_电商常见问题微调模板', category: 'Prompt模板', usageCount: 242, version: 'v2.1', size: '20 KB' },
    { id: 'ass-2', name: '总经理二次财务审查高风险控制流', category: '流程模板', usageCount: 120, version: 'v1.4', size: '4.2 MB' },
    { id: 'ass-3', name: 'WeWork_API_Token_安全清洗网关组件', category: '自定义组件', usageCount: 45, version: 'v3.0', size: '150 KB' },
    { id: 'ass-4', name: 'Milvus_一击混合召回相似性度量文档集', category: '技术文档', usageCount: 189, version: 'v1.0', size: '2.4 MB' }
  ]);
  const [searchAssetQuery, setSearchAssetQuery] = useState('');

  // 6.5 Live Co-coding session lock
  const [isWorkspaceLocked, setIsWorkspaceLocked] = useState(false);
  const [collabLiveLogs, setCollabLiveLogs] = useState<string[]>([
    '王小明 (Admin) 已上线协同。',
    '张强 挂起对「退货意图分类.ts」文件的在线锁定。'
  ]);

  const handleTaskColumnChange = (taskId: string, targetCol: string) => {
    setKanbanTasks(prev => prev.map(t => t.id === taskId ? { ...t, column: targetCol } : t));
  };

  const handleAddTeammate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim() || !newName.trim()) return;
    setMembers(prev => [
      ...prev,
      { id: `m-${prev.length + 1}`, name: newName, email: newEmail, role: 'Developer', status: 'Invited' }
    ]);
    setShowInviteModal(false);
    setNewName('');
    setNewEmail('');
    alert('【电子邀请】成功发出！对方将在邮箱接到跳转链一键激活绑定。');
  };

  const handleCreateTeamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamForm.name.trim()) return;
    const nt: TeamItem = {
      id: `team-${teams.length + 1}`,
      name: newTeamForm.name,
      leader: newTeamForm.leader,
      membersCount: 1,
      roleCount: { '负责人': 1, '开发者': 0, '测试者': 0, '访客': 0 },
      resourceCount: 0,
      storageQuota: newTeamForm.storage,
      computeQuota: newTeamForm.compute,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setTeams(prev => [...prev, nt]);
    setShowCreateTeamModal(false);
    setNewTeamForm({ name: '', leader: '王小明', storage: '20 GB', compute: '1 * NV_A100' });
    alert('【成功创建团队】已为团队持久化割接物理算力网卡和存储桶。');
  };

  const handleCreateTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskForm.title.trim()) return;
    const nt = {
      id: `t-${kanbanTasks.length + 1}`,
      title: newTaskForm.title,
      column: 'BACKLOG',
      assign: newTaskForm.assignee,
      priority: newTaskForm.priority,
      type: newTaskForm.type,
      deadline: newTaskForm.deadline
    };
    setKanbanTasks(prev => [...prev, nt]);
    setShowCreateTaskModal(false);
    setNewTaskForm({ title: '', description: '', type: '开发任务', priority: 'High', assignee: '张强', deadline: '2026-07-01' });
    alert('【创建任务】任务已合入看板池中，临期系统提早24h发邮件督促。');
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectForm.name) return;
    const np = {
      id: `proj-${projectsList.length + 1}`,
      name: newProjectForm.name,
      agentsCount: 0,
      modelsCount: 0,
      datasetsCount: 0,
      kbCount: 0,
      tasksActive: 0,
      status: '运行中'
    };
    setProjectsList(prev => [...prev, np]);
    setShowCreateProjectModal(false);
    setNewProjectForm({ name: '' });
    alert('【建立项目】项目空间租户隔离单元合规完成。');
  };

  return (
    <div className="space-y-6">
      
      {/* 6.1 TEAM MANAGEMENT (团队管理) */}
      {currentSubTab === 'team' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-md font-bold text-slate-900">协同研讨团队配额及成员目录</h2>
              <p className="text-xs text-slate-500">直观控制各部门子账户的物理算力、独占内存及只读访客授权策略。</p>
            </div>
            <div className="flex gap-2">
              <button 
                id="btn-create-team"
                onClick={() => setShowCreateTeamModal(true)}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> 建立新架构分队
              </button>
              <button 
                id="btn-invite-colleague"
                onClick={() => setShowInviteModal(true)}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" /> 邀请新同事
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            
            {/* Teams active quotas table */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">物理研发分队指标</span>
              <div className="overflow-x-auto border rounded-xl text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-550 font-semibold">
                      <th className="p-3">分队名称</th>
                      <th className="p-3">负责人</th>
                      <th className="p-3">激活总人数</th>
                      <th className="p-3">成员构成 (负责人/开发/测试)</th>
                      <th className="p-3">独占存储配额</th>
                      <th className="p-3">算力占用资源</th>
                      <th className="p-3 text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-755">
                    {teams.map(team => (
                      <tr key={team.id} className="hover:bg-slate-50/40">
                        <td className="p-3 font-bold text-slate-900">{team.name}</td>
                        <td className="p-3 font-bold text-slate-700">{team.leader}</td>
                        <td className="p-3 font-mono font-bold text-indigo-600">{team.membersCount} 名</td>
                        <td className="p-3 text-slate-500 text-[10px]">
                          饰: {team.roleCount['负责人']}名 | 开: {team.roleCount['开发者']}名 | 测: {team.roleCount['测试者']}名
                        </td>
                        <td className="p-3 font-mono">{team.storageQuota}</td>
                        <td className="p-3 font-mono text-indigo-700 font-bold">{team.computeQuota}</td>
                        <td className="p-3 text-right">
                          <button 
                            onClick={() => {
                              if(window.confirm('是否确定要解散并清退此队伍算力环境？')) {
                                setTeams(prev => prev.filter(t => t.id !== team.id));
                              }
                            }}
                            className="text-rose-500 hover:text-rose-700 text-xs font-semibold"
                          >
                            解散退款
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Teammates individual permission lists */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">所有团队活动成员详情</span>
              <div className="overflow-x-auto border border-slate-150 rounded-xl text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                      <th className="p-3">姓名</th>
                      <th className="p-3">企业电子邮箱</th>
                      <th className="p-3">协同角色</th>
                      <th className="p-3">角色状态</th>
                      <th className="p-3 text-right">安全断网</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {members.map(member => (
                      <tr key={member.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3 font-bold text-slate-900">{member.name}</td>
                        <td className="p-3 font-mono text-slate-500">{member.email}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded font-bold text-[10px]">
                            {member.role === 'Admin' ? '负责人' : member.role === 'Developer' ? '开发者' : '二组审核测试人'}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            member.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-150 text-slate-400'
                          }`}>
                            {member.status === 'Active' ? '已激活' : '已派发邀请信'}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button 
                            onClick={() => {
                              if(window.confirm(`确定要移除 ${member.name} 并清收代码编辑锁定账户吗？`)) {
                                setMembers(prev => prev.filter(m => m.id !== member.id));
                              }
                            }}
                            className="p-1 p-1 text-slate-400 hover:text-rose-600"
                            title="一击移除"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* Invitation colleague form modal */}
          {showInviteModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
              <form onSubmit={handleAddTeammate} className="bg-white rounded-2xl p-6 border w-full max-w-sm space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-sm font-bold text-slate-900">邀请入驻项目团队</h3>
                  <button type="button" onClick={() => setShowInviteModal(false)} className="text-slate-400">&times;</button>
                </div>
                <div className="space-y-3.5 text-xs">
                  <div className="space-y-1">
                    <label className="text-slate-600 block">新同事姓名</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. 郭晓芬"
                      value={newName}
                      onChange={e => setNewName(e.target.value)}
                      className="w-full bg-slate-50 border p-2 rounded"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-600 block">企业注册邮箱</label>
                    <input 
                      type="email" 
                      required
                      placeholder="e.g. xiaofen.guo@company.com"
                      value={newEmail}
                      onChange={e => setNewEmail(e.target.value)}
                      className="w-full bg-slate-50 border p-2 rounded"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1 text-xs">
                  <button type="button" onClick={() => setShowInviteModal(false)} className="px-3 py-1.5 border rounded">取消</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold">派递邀请函</button>
                </div>
              </form>
            </div>
          )}

          {/* Create Team Form Modal */}
          {showCreateTeamModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
              <form onSubmit={handleCreateTeamSubmit} className="bg-white rounded-2xl p-6 border w-full max-w-md space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-sm font-bold text-slate-900">成立全新物理研发队伍</h3>
                  <button type="button" onClick={() => setShowCreateTeamModal(false)} className="text-slate-400">&times;</button>
                </div>
                <div className="space-y-3.5 text-xs">
                  <div className="space-y-1">
                    <label className="text-slate-600 block">分队名称</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. 意图拦截先锋队"
                      value={newTeamForm.name}
                      onChange={e => setNewTeamForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-slate-50 border p-2 rounded"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-slate-600 block">独立隔离磁盘</label>
                      <select 
                        value={newTeamForm.storage} 
                        onChange={e => setNewTeamForm(prev => ({ ...prev, storage: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded"
                      >
                        <option value="20 GB">分配 20 GB 规格</option>
                        <option value="50 GB">分配 50 GB 超大规格</option>
                        <option value="100 GB">分配 100 GB 极高配置</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-600 block">算力专属GPU卡槽数</label>
                      <select 
                        value={newTeamForm.compute} 
                        onChange={e => setNewTeamForm(prev => ({ ...prev, compute: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded"
                      >
                        <option value="1 * NV_A100">1 * NVIDIA A100 算片</option>
                        <option value="2 * NV_A100">2 * NVIDIA A100 联片组</option>
                        <option value="CPU Shared">无卡槽 (纯CPU并网)</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1 text-xs">
                  <button type="button" onClick={() => setShowCreateTeamModal(false)} className="px-3 py-1.5 border rounded">取消</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold">立刻租割物理空间</button>
                </div>
              </form>
            </div>
          )}

        </div>
      )}

      {/* 6.2 THE WORKSPACE PROJECTS (项目空间) */}
      {currentSubTab === 'workspace-projects' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-5">
          <div className="flex justify-between items-center sm:flex-row flex-col gap-2">
            <div>
              <h2 className="text-md font-bold text-slate-900">企业租户级多路隔离项目工作区</h2>
              <p className="text-xs text-slate-500">将不同的业务产品线分割，彻底封堵跨业务部门的数据泄漏与账目Token冒名顶替。</p>
            </div>
            
            <button 
              id="btn-create-project"
              onClick={() => setShowCreateProjectModal(true)}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 筹建全新的项目工作空间
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projectsList.map(proj => (
              <div key={proj.id} className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50 hover:shadow-2xs transition-all space-y-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="font-bold text-slate-900 text-xs block truncate max-w-[170px]">{proj.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">空间单元ID: {proj.id}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                    proj.status === '运行中' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {proj.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-500 border-t border-b py-2.5 my-1 bg-white p-2 rounded-xl">
                  <div>部署智能体: <strong className="text-slate-800">{proj.agentsCount} 个</strong></div>
                  <div>推理大模型: <strong className="text-slate-800">{proj.modelsCount} 组</strong></div>
                  <div>微调数据集: <strong className="text-slate-800">{proj.datasetsCount} 批</strong></div>
                  <div>向量知识库: <strong className="text-slate-800">{proj.kbCount} 个</strong></div>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">活跃中的协同任务: <strong className="text-slate-800">{proj.tasksActive}</strong></span>
                  <button 
                    onClick={() => {
                      setProjectsList(prev => prev.map(p => p.id === proj.id ? { ...p, status: p.status === '已归档' ? '运行中' : '已归档' } : p));
                      alert(`【空间流变】项目: ${proj.name} 状态已更新。`);
                    }}
                    className="text-indigo-600 hover:text-indigo-800 font-semibold"
                  >
                    {proj.status === '已归档' ? '激活解冻' : '一键归档'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {showCreateProjectModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
              <form onSubmit={handleCreateProject} className="bg-white rounded-2xl p-6 border w-full max-w-sm space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-sm font-bold text-slate-900">创建新项目工作空间</h3>
                  <button type="button" onClick={() => setShowCreateProjectModal(false)} className="text-slate-400">&times;</button>
                </div>
                <div className="space-y-1 text-xs">
                  <label className="text-slate-600 block">新项目名称</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. 跨境电商意图二次核验系统"
                    value={newProjectForm.name}
                    onChange={e => setNewProjectForm({ name: e.target.value })}
                    className="w-full bg-slate-50 border p-2 rounded focus:outline-blue-500 font-sans"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1 text-xs">
                  <button type="button" onClick={() => setShowCreateProjectModal(false)} className="px-3 py-1.5 border rounded">取消</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold">开启租地隔离</button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* 6.3 TASK MANAGEMENT (任务管理) */}
      {currentSubTab === 'tasks' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border p-6 flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <h2 className="text-md font-bold text-slate-900">敏捷在线协同看板与时间计划矩阵 (Sprint Board)</h2>
              <p className="text-xs text-slate-500">以敏捷看板或简单甘特图观察每个智能体或向量配置微调等推进阶段。</p>
            </div>

            <div className="flex gap-2 text-xs font-semibold">
              <div className="border rounded bg-slate-100 p-0.5 flex gap-1 items-center">
                <button 
                  onClick={() => setViewMode('kanban')}
                  className={`px-2.5 py-1 rounded transition-all ${viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-400'}`}
                >
                  排期看板
                </button>
                <button 
                  onClick={() => setViewMode('gantt')}
                  className={`px-2.5 py-1 rounded transition-all ${viewMode === 'gantt' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-400'}`}
                >
                  临期计划
                </button>
              </div>

              <button 
                id="btn-create-task"
                onClick={() => setShowCreateTaskModal(true)}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> 增加新协同任务
              </button>
            </div>
          </div>

          {/* Kanban Board Layout */}
          {viewMode === 'kanban' ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { id: 'BACKLOG', name: '待审规划池' },
                { id: 'IMPLEMENTING', name: '任务开发中' },
                { id: 'REVIEW', name: '评测双审阶段' },
                { id: 'COMPLETED', name: '已完成/发布合并' }
              ].map(col => (
                <div key={col.id} className="p-4 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-3 shrink-0 min-h-[400px] overflow-y-auto">
                  <span className="text-xs font-bold text-slate-800 block pb-1 border-b text-center uppercase tracking-wider">{col.name}</span>
                  
                  {kanbanTasks.filter(t => t.column === col.id).map(task => (
                    <div key={task.id} className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-3xs space-y-2.5 hover:border-indigo-400 transition-all select-none">
                      <div className="flex justify-between items-start">
                        <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] font-mono break-all">{task.type}</span>
                        <span className={`px-1 py-0.5 rounded text-[8px] font-bold ${
                          task.priority === 'High' ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-500'
                        }`}>{task.priority === 'High' ? '高急迫' : '日常'}</span>
                      </div>
                      
                      <span className="text-xs font-bold text-slate-900 leading-normal block">{task.title}</span>
                      
                      <div className="flex justify-between items-center text-[10px] text-slate-450 pt-2 border-t border-slate-100">
                        <span>负责人: <strong className="text-slate-800 font-bold">{task.assign}</strong></span>
                        
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span className="font-mono text-[9px] text-slate-400">{task.deadline}</span>
                          
                          <select 
                            value={task.column} 
                            onChange={e => handleTaskColumnChange(task.id, e.target.value)}
                            className="bg-slate-50 text-slate-600 border rounded cursor-pointer p-0.5"
                          >
                            <option value="BACKLOG">排期</option>
                            <option value="IMPLEMENTING">开发</option>
                            <option value="REVIEW">评审</option>
                            <option value="COMPLETED">打钩</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            // Gantt list view representing deadlines
            <div className="bg-white rounded-xl border p-5 space-y-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">敏捷倒计时日程</span>
              <div className="space-y-3.5">
                {kanbanTasks.map(task => (
                  <div key={task.id} className="p-4 bg-slate-50 border rounded-xl flex items-center justify-between text-xs font-mono gap-4">
                    <div className="space-y-1 max-w-sm">
                      <span className="font-bold font-sans text-slate-950 block">{task.title}</span>
                      <p className="text-[10px] text-slate-400">成员: {task.assign} &bull; 分类: {task.type}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">合同截止剩余</span>
                        <span className="font-bold text-blue-600 font-mono text-[11px]">{task.deadline}</span>
                      </div>
                      <span className="px-2 py-1 bg-slate-200 rounded font-bold text-[10px]">{task.column}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Create Task modal */}
          {showCreateTaskModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
              <form onSubmit={handleCreateTaskSubmit} className="bg-white rounded-2xl p-6 border w-full max-w-md space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-sm font-bold text-slate-900">分配新协同任务</h3>
                  <button type="button" onClick={() => setShowCreateTaskModal(false)} className="text-slate-400">&times;</button>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <label className="text-slate-600 block">任务标题</label>
                    <input 
                      type="text" 
                      required
                      placeholder="例如: 完善退款流的双向扣账校验"
                      value={newTaskForm.title}
                      onChange={e => setNewTaskForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full bg-slate-50 border p-2 rounded"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-slate-600 block">任务模式</label>
                      <select 
                        value={newTaskForm.type}
                        onChange={e => setNewTaskForm(prev => ({ ...prev, type: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded"
                      >
                        <option value="开发任务">开发任务</option>
                        <option value="提示词对齐">提示词优化对齐</option>
                        <option value="红蓝对抗测试">红蓝对抗毒性审核</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-600 block">承接指派负责人</label>
                      <select 
                        value={newTaskForm.assignee}
                        onChange={e => setNewTaskForm(prev => ({ ...prev, assignee: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded"
                      >
                        <option value="张强">张强 (开发负责人)</option>
                        <option value="李华">李华 (提示词专家)</option>
                        <option value="王梦莹">王梦莹 (标注主管)</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-slate-600 block">急迫优先级</label>
                      <select 
                        value={newTaskForm.priority}
                        onChange={e => setNewTaskForm(prev => ({ ...prev, priority: e.target.value as any }))}
                        className="w-full bg-slate-50 border p-2 rounded font-bold"
                      >
                        <option value="High">核心紧急件 (P0)</option>
                        <option value="Medium">常规迭代 (P1)</option>
                        <option value="Low">背景备存 (P2)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-600 block">契约截止交期</label>
                      <input 
                        type="date"
                        value={newTaskForm.deadline}
                        onChange={e => setNewTaskForm(prev => ({ ...prev, deadline: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded font-mono"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1 text-xs">
                  <button type="button" onClick={() => setShowCreateTaskModal(false)} className="px-3 py-1.5 border rounded">取消</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold">立刻合入敏捷集</button>
                </div>
              </form>
            </div>
          )}

        </div>
      )}

      {/* 6.4 SHARED ASSETS (共享资源库) */}
      {currentSubTab === 'shared-assets' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-md font-bold text-slate-900">企业级通用 Prompt / 流程自定义公共共享组件库</h2>
              <p className="text-xs text-slate-500">将高溢价提示词模板、API转换中间件、或向量召回组件公开给其他分舵，阻止各工作站重复造轮子。</p>
            </div>

            <div className="flex items-center gap-3">
              {/* Storage indicator */}
              <div className="text-right text-xs font-mono font-bold shrink-0 text-slate-500">
                <div>已占用空间: <strong className="text-blue-600">4.52 MB / 10 MB</strong></div>
                <div className="text-[10px] text-slate-400">45.2% 共享库已满</div>
              </div>
            </div>
          </div>

          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input 
              type="text" 
              placeholder="搜索公共提示词模板/自定义前端组件..."
              value={searchAssetQuery}
              onChange={e => setSearchAssetQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:ring-1 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assetsList.filter(a => a.name.toLowerCase().includes(searchAssetQuery.toLowerCase())).map(asset => (
              <div key={asset.id} className="p-4.5 border border-slate-150 rounded-2xl bg-slate-50/50 hover:shadow-2xs transition-all flex justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-indigo-500" />
                    <span className="font-bold text-slate-900 text-xs font-mono">{asset.name}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 space-y-0.5 font-mono">
                    <div>资源分类: <strong className="text-slate-700 font-sans">{asset.category}</strong></div>
                    <div>库藏版本: {asset.version} &bull; 文件大小: {asset.size}</div>
                  </div>
                </div>

                <div className="text-right flex flex-col justify-between items-end shrink-0">
                  <span className="text-[10px] font-mono text-slate-400 block">全站克隆: {asset.usageCount}次</span>
                  <button 
                    onClick={() => {
                      alert(`【一键同步引流】组件: ${asset.name} 代码包已合入您当前的低代码画布。可在智能体开发/低代码页面直接调用。`);
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-800 font-bold text-[10px] border rounded shadow-3xs cursor-pointer"
                  >
                    调用此模板
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6.5 LIVE COLLAB (在线协同) */}
      {currentSubTab === 'live-collab' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
            <div>
              <h2 className="text-md font-bold text-slate-900">代码/提示词多路 实时连线协同开发沙箱 (Live Pairing Grid)</h2>
              <p className="text-xs text-slate-500">模拟多人对同一个低代码流程画布或提示词文本连线高频键入，协同审查版本冲突。</p>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => {
                  setIsWorkspaceLocked(!isWorkspaceLocked);
                  setCollabLiveLogs(prev => [
                    ...prev,
                    `${isWorkspaceLocked ? '管理员王小明已撤销全局代码锁定。' : '管理员王小明锁定了全链路 Canvas，当前只允许排他式独占写入。'}`
                  ]);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border flex items-center gap-1 cursor-pointer transition-colors ${
                  isWorkspaceLocked 
                    ? 'bg-rose-50 border-rose-200 text-rose-700 font-bold' 
                    : 'bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <LockKeyhole className="w-3.5 h-3.5" /> {isWorkspaceLocked ? '退出核心锁定' : '锁定主协同编辑'}
              </button>
              <button 
                onClick={() => alert('【评论注入】已成功在第24行代码挂靠讨论框。')}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-900 hover:bg-black text-white rounded-lg cursor-pointer"
              >
                提报协同评论评论
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-2.5">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span className="font-bold flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-emerald-500" /> core_agent_policy.ts-协同编辑窗口</span>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold font-mono">2位成员在线</span>
              </div>

              <div className="bg-slate-950 text-slate-350 p-5 rounded-2xl font-mono text-xs leading-relaxed space-y-2 select-text border border-slate-800 shadow-inner">
                <div><span className="text-slate-500">// 对话阻断风审核心拦截分支</span></div>
                <div><span className="text-yellow-400">export async function</span> <span className="text-indigo-400">verifyRefundRisk</span>(orderId: string) {'{'}</div>
                <div>&nbsp;&nbsp;<span className="text-purple-400">const</span> isSpam = <span className="text-yellow-400">async</span> verifyBlackList(orderId);</div>
                <div>&nbsp;&nbsp;<span className="text-purple-450">if</span> (isSpam) {'{'}</div>
                <div>&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-slate-500">// 王小明 (Lead)正在纠偏此处高额风控判定逻辑</span></div>
                <div className="bg-slate-800/80 p-1 rounded inline-block text-white font-bold animate-pulse text-[10px] my-1 border border-indigo-500">
                  王小明 正在润色: return { '{' } action: "INTERCEPT", isRisk: true, threshold: 500 { '}' }
                </div>
                <div>&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-yellow-400">return</span> INTERCEPT;</div>
                <div>&nbsp;&nbsp;{'}'}</div>
                <div>{'}'}</div>
              </div>
            </div>

            {/* Micro logging */}
            <div className="bg-slate-50 border rounded-2xl p-5 space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">实时协同操作动态流</span>
              <div className="space-y-2 text-xs font-mono leading-relaxed max-h-56 overflow-y-auto">
                {collabLiveLogs.map((log, i) => (
                  <div key={i} className="text-slate-600 border-b pb-1.5 border-slate-200/50">
                    &bull; {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6.6 COLLAB ACTIVITY (协同动态) */}
      {currentSubTab === 'collab-activity' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-5">
          <div>
            <h2 className="text-md font-bold text-slate-900">协同研讨及操作全要素历史活动流水</h2>
            <p className="text-xs text-slate-505">展现谁在什么时间创建、回滚或者是删除提交了代码及大模型提示词。</p>
          </div>

          <div className="space-y-4 border-l pl-4 border-slate-150">
            {[
              { operator: '王小明 (Admin负责人)', action: '创建并线上部署了「客户极速自动退货全链路智能体系 (v2.4.0)」', time: '10分钟前', icon: <GitBranch className="w-3.5 h-3.5 text-indigo-500" /> },
              { operator: '李华 (Developer)', action: '提交并通过了「eCommerce_Refund_SFT_Dialog_10K.json」多轮样本清洗校对', time: '5小时前', icon: <CheckSquare className="w-3.5 h-3.5 text-emerald-500" /> },
              { operator: '张强 (Developer)', action: '修改画布连线关系，向「金牌财务合规审核」流程引入 TopK 召回 3 次限制参数', time: '昨天 12:42', icon: <Sparkles className="w-3.5 h-3.5 text-amber-500" /> },
              { operator: '赵颖 (Evaluator)', action: '提报了关于「对外商业合同法律审计助手」合规性的第一次测试不合格报告', time: '2026-06-21 10:14', icon: <AlertTriangle className="w-3.5 h-3.5 text-rose-500" /> }
            ].map((activity, idx) => (
              <div key={idx} className="text-xs relative">
                {/* Visual Bullet */}
                <div className="absolute -left-[24px] top-1 bg-white border border-slate-200 rounded-full p-0.5 shadow-3xs">
                  {activity.icon}
                </div>
                
                <span className="font-bold text-slate-950 block">{activity.operator}</span>
                <span className="text-slate-500 text-[11px] leading-relaxed block mt-0.5">{activity.action}</span>
                <span className="text-[10px] text-slate-400 block font-mono mt-0.5">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
