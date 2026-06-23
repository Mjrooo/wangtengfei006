import React, { useState } from 'react';
import { 
  Sparkles, 
  Terminal, 
  Users, 
  ShieldCheck, 
  Clock, 
  Bell, 
  CheckCircle, 
  AlertTriangle, 
  X, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Cpu,
  BookmarkCheck,
  ArrowUpRight,
  ThumbsUp,
  Ban,
  Activity,
  HardDrive,
  User,
  Check,
  Filter,
  Eye,
  Settings,
  Mail,
  MessageSquare,
  AlertOctagon,
  FileText,
  MousePointer,
  RotateCcw,
  RefreshCw,
  Sliders
} from 'lucide-react';
import { TodoItem, SystemMessage } from '../types';

interface WorkbenchProps {
  currentSubTab: string;
  onNavigateTo: (tabId: string) => void;
}

// Highly comprehensive todo list in line with Section 1.2
const INITIAL_TODOS: TodoItem[] = [
  { id: 'todo-1', title: '【待测试智能体】财务合规报账校验 Agent (v2.1-beta) 联调测试', category: '待测试智能体', creator: '李华 (研发组)', priority: 'High', status: 'Pending', createdAt: '2026-06-22 14:30', deadline: '2026-06-25' },
  { id: 'todo-2', title: '【待发布智能体】客服退换货高效秒赔 Agent (v1.4.0) 预发环境发布审核', category: '待发布智能体', creator: '王强 (产品组)', priority: 'High', status: 'Pending', createdAt: '2026-06-21 09:15', deadline: '2026-06-24' },
  { id: 'todo-3', title: '【待审批任务】关于挂载「2026Q2财务核心资产敏感审计集」的高危提权申请', category: '待审批任务', creator: '陈刚 (法务专家)', priority: 'High', status: 'Pending', createdAt: '2026-06-22 18:20', deadline: '2026-06-23' },
  { id: 'todo-4', title: '【待处理告警】QPS 压力超限监控告警：智能合同检索 Agent 调用耗时抖动超 1.2s', category: '待处理告警', creator: '系统监控网关', priority: 'High', status: 'Pending', createdAt: '2026-06-22 19:10', deadline: '2026-06-22 23:59' },
  { id: 'todo-5', title: '【协同即将到期】Jira #402：关于「中英文双语大模型在敏感客服回复词条」的协同评审', category: '协同即将到期', creator: '张美 (协同专员)', priority: 'Medium', status: 'Pending', createdAt: '2026-06-20 11:00', deadline: '2026-06-23' },
  { id: 'todo-6', title: '【待确认权限申请】电商售后零售空间「外部测试租户 Token 注入API」访问安全确认', category: '待确认权限申请', creator: '戴维 (外部联调商)', priority: 'Low', status: 'Pending', createdAt: '2026-06-19 17:45', deadline: '2026-06-26' },
  { id: 'todo-7', title: '【待审核数据集/模型】「2026年Q1电商退换政策客服会话语料集 (50k lines)」安全脱敏审核', category: '待审核数据资源', creator: '赵丽 (数据组长)', priority: 'Medium', status: 'Pending', createdAt: '2026-06-22 10:30', deadline: '2026-06-25' }
];

// Rich messages list in line with Section 1.3
const INITIAL_MESSAGES: SystemMessage[] = [
  { id: 'msg-1', title: '系统部署成功', content: '「智能合同解读 Agent (v2.0.4)」 已成功通过灰度测试，正式部署至生产集群 K8s-Agent-Cluster-B，对外开放 QPS 提升至 100。', type: 'success', time: '10分钟前', read: false },
  { id: 'msg-2', title: '推理算力占用警戒', content: '算力池 A100_80GB_Cluster_A 利用率已连续 15 分钟超过 92%，准备触发弹性扩容或请求限速策略。', type: 'warning', time: '30分钟前', read: false },
  { id: 'msg-3', title: '知识库增量同步失败', content: '「企业报销合规知识库」在解析 PDF 附件《2026Q2差旅报销补充规定.pdf》时格式破损，导致向量分块失败，请重新配置。', type: 'error', time: '2小时前', read: false },
  { id: 'msg-4', title: '团队成员加入提醒', content: '安全审计专员「陈红 (hong.chen@company.com)」接受了您的项目邀请，正式加入协同开发空间。', type: 'info', time: '5小时前', read: true },
  { id: 'msg-5', title: '微微调训练完成通知', content: '针对智能代码助手的「DeepSeek-Coder-7B」微调训练任务 (Epoch 25/25) 顺利结束，耗时 4h 12m，Loss 降至 0.082。', type: 'success', time: '昨天 12:40', read: true },
  { id: 'msg-6', title: '流程审核被驳回', content: '大宗财报智能解构流 (v1.2) 中的「大模型摘要节点」敏感词名单不健全，已被合规团队打回，请在 Prompt 环节添加隐私防泄漏约束后再提交。', type: 'error', time: '前天 09:12', read: false }
];

export function Workbench({ currentSubTab, onNavigateTo }: WorkbenchProps) {
  const [todos, setTodos] = useState<TodoItem[]>(INITIAL_TODOS);
  const [messages, setMessages] = useState<SystemMessage[]>(INITIAL_MESSAGES);
  const [filterType, setFilterType] = useState<string>('all');
  const [todoStatusFilter, setTodoStatusFilter] = useState<string>('Pending');
  const [todoCategoryFilter, setTodoCategoryFilter] = useState<string>('All');
  
  // Operational audit logs
  const [auditLogs, setAuditLogs] = useState([
    { id: 'log-1', operator: '管理员', action: '批准发布', target: '财务脱敏智能体 v1.2', time: '10分钟前', ip: '10.23.40.11', status: '成功' },
    { id: 'log-2', operator: 'Xiaoming.Wang', action: '修改代码', target: 'agent.ts inside AgentDev', time: '32分钟前', ip: '10.23.41.98', status: '成功' },
    { id: 'log-3', operator: '管理员', action: '敏感词安全检测', target: '京东客服Prompt_V2.3', time: '1小时前', ip: '10.23.40.11', status: '通过' },
    { id: 'log-4', operator: '系统守护进程', action: '定时检索同步', target: '2026政策手册PDF向量库', time: '2小时前', ip: '127.0.0.1', status: '成功' },
    { id: 'log-5', operator: '李萌', action: '导出流程模板', target: '多语出海客服编排流.json', time: '5小时前', ip: '10.23.44.15', status: '成功' }
  ]);

  // Channel toggle settings inside Section 1.3
  const [channels, setChannels] = useState({
    system: true,
    email: true,
    sms: false,
    wecom: true,
    webhook: false
  });

  const [showChannelModal, setShowChannelModal] = useState<boolean>(false);

  // Handle approvals
  const handleTodoAction = (todoId: string, action: 'Approved' | 'Rejected' | 'Done') => {
    setTodos(prev => prev.map(todo => {
      if (todo.id === todoId) {
        return { ...todo, status: action };
      }
      return todo;
    }));
  };

  // Mark all messages as read
  const markAllRead = () => {
    setMessages(prev => prev.map(m => ({ ...m, read: true })));
  };

  // Toggle single read state
  const toggleRead = (msgId: string) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, read: !m.read } : m));
  };

  // Filter messages
  const filteredMessages = messages.filter(msg => {
    if (filterType === 'all') return true;
    return msg.type === filterType;
  });

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            北京研发中心工作台
            <span className="p-1 px-1.5 text-xs bg-blue-50 border border-blue-100 rounded-md font-normal text-blue-600 block text-center">
              V1.4.0 企业版
            </span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            欢迎回来，系统管理员。今日平台整体服务健康，8个模块功能已全面加载就绪。
          </p>
        </div>
        <div id="workbench-time-display" className="text-right text-xs text-slate-400 font-mono hidden md:block">
          <div>当前本地时间</div>
          <div className="text-slate-700 font-semibold text-sm">2026-06-22 19:48:52</div>
        </div>
      </div>

      {/* RENDER BY DYNAMIC TAB */}
      {currentSubTab === 'overview' && (
        <div className="space-y-6">
          {/* Section 1.1 Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Row 1: Agent status */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-row items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-slate-400 block font-medium">线上智能体总数</span>
                <span className="text-2xl font-bold font-mono text-slate-800">56 <span className="text-xs font-normal text-slate-400">个</span></span>
                <div className="flex gap-2 text-[10px] mt-1 text-slate-500">
                  <span className="text-emerald-600 font-bold">● {42} 运行中</span>
                  <span className="text-slate-500">○ {11} 已停止</span>
                  <span className="text-rose-600 font-bold">▲ {3} 异常</span>
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                <Cpu className="w-6 h-6" />
              </div>
            </div>

            {/* Row 2: Inference Calls */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-row items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-slate-400 block font-medium">今日调用次数</span>
                <span className="text-2xl font-bold font-mono text-slate-800">1,482,910 <span className="text-xs font-normal text-slate-400">次</span></span>
                <div className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3" /> QPS +14.2% (当日峰值 220)
                </div>
              </div>
              <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
                <CheckCircle className="w-6 h-6 animate-pulse" />
              </div>
            </div>

            {/* Row 3: Active users & assets */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-row items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-slate-400 block font-medium">今日活跃用户 / 资源数</span>
                <span className="text-2xl font-bold font-mono text-slate-800">12,940 <span className="text-xs font-normal text-slate-400">人</span></span>
                <div className="flex gap-2 text-[10px] mt-1 text-slate-500">
                  <span>模型资源: <strong className="font-mono text-blue-600">24</strong></span>
                  <span>|</span>
                  <span>数据集: <strong className="font-mono text-emerald-600">68</strong></span>
                </div>
              </div>
              <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
                <Users className="w-6 h-6" />
              </div>
            </div>

            {/* Row 4: Pending actions */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-row items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-slate-400 block font-medium">待我处理任务数</span>
                <span className="text-2xl font-bold font-mono text-blue-600">
                  {todos.filter(t => t.status === 'Pending').length} <span className="text-xs font-normal text-slate-400">件</span>
                </span>
                <span className="text-[10px] text-rose-500 block font-semibold">高优先级急需处理: {todos.filter(t => t.status === 'Pending' && t.priority === 'High').length} 个</span>
              </div>
              <div className="p-3 bg-rose-50 rounded-lg text-rose-600">
                <BookmarkCheck className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Section 1.1 Visual SVG Charts row for call trends, latency & tokens */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart 1: Calling Trajectory */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-700">智能体调用趋势图 (今日流量轨迹)</h4>
                  <p className="text-[10px] text-slate-400">24小时全谱采样 / 单峰峰值：95k/hr</p>
                </div>
                <span className="text-[11px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded font-mono">+12.4%</span>
              </div>
              
              {/* Beautiful responsive Sparkline/Area SVG path */}
              <div className="h-32 bg-slate-50 rounded-lg border border-slate-100 flex items-end justify-center px-2 py-4 relative">
                {/* SVG Curves */}
                <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                  <defs>
                    <linearGradient id="area-grad-1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {/* Grid Lines */}
                  <line x1="0" y1="20" x2="100" y2="20" stroke="#f1f5f9" strokeWidth="0.5" />
                  <line x1="0" y1="50" x2="100" y2="50" stroke="#f1f5f9" strokeWidth="0.5" />
                  <line x1="0" y1="80" x2="100" y2="80" stroke="#f1f5f9" strokeWidth="0.5" />
                  {/* Curve Fill */}
                  <path d="M 0 90 Q 20 80, 30 50 T 60 40 T 80 15 T 100 25 L 100 100 L 0 100 Z" fill="url(#area-grad-1)" />
                  {/* Curve Stroke */}
                  <path d="M 0 90 Q 20 80, 30 50 T 60 40 T 80 15 T 100 25" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
                  {/* Active Point */}
                  <circle cx="80" cy="15" r="3.5" fill="#3b82f6" stroke="white" strokeWidth="1" className="animate-ping" />
                  <circle cx="80" cy="15" r="2.5" fill="#1d4ed8" stroke="white" strokeWidth="1" />
                </svg>
                {/* Timeline labels labels bottom */}
                <div className="absolute bottom-1 inset-x-0 px-3 flex justify-between text-[8px] font-mono text-slate-400">
                  <span>02:00</span>
                  <span>08:00</span>
                  <span>14:00</span>
                  <span>20:00 (高峰)</span>
                  <span>02:00</span>
                </div>
              </div>
            </div>

            {/* Chart 2: Avg Response Time */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-700">平均响应时间趋势图 (小时级监控)</h4>
                  <p className="text-[10px] text-slate-400">各可用性节点加权秒延迟 / P95: 320ms</p>
                </div>
                <span className="text-[11px] text-blue-600 font-bold bg-blue-50 px-1.5 py-0.5 rounded font-mono">220ms 均值</span>
              </div>
              
              {/* Custom SVG Steps & Bar simulation */}
              <div className="h-32 bg-slate-50 rounded-lg border border-slate-100 flex items-end justify-center px-4 py-4 relative">
                <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                  <line x1="0" y1="30" x2="100" y2="30" stroke="#f1f5f9" strokeWidth="0.5" />
                  <line x1="0" y1="60" x2="100" y2="60" stroke="#f1f5f9" strokeWidth="0.5" />
                  {/* Columns */}
                  <rect x="5" y="60" width="6" height="30" fill="#e2e8f0" rx="1.5" />
                  <rect x="18" y="45" width="6" height="45" fill="#cbd5e1" rx="1.5" />
                  <rect x="31" y="32" width="6" height="58" fill="#94a3b8" rx="1.5" />
                  <rect x="44" y="22" width="6" height="68" fill="#3b82f6" rx="1.5" />
                  <rect x="57" y="35" width="6" height="55" fill="#60a5fa" rx="1.5" />
                  <rect x="70" y="48" width="6" height="42" fill="#93c5fd" rx="1.5" />
                  <rect x="83" y="15" width="6" height="75" fill="#f43f5e" rx="1.5" /> {/* Latency alert */}
                  <rect x="91" y="30" width="6" height="60" fill="#2563eb" rx="1.5" />
                </svg>
                <div className="absolute top-2 right-2 bg-rose-50 border border-rose-100 text-[8px] text-rose-600 px-1 rounded scale-90 font-semibold font-mono">
                  18:00 告警抖动 820ms
                </div>
                <div className="absolute bottom-1 inset-x-0 px-3 flex justify-between text-[8px] font-mono text-slate-400">
                  <span>10:00</span>
                  <span>13:00</span>
                  <span>16:00</span>
                  <span>18:00 (抖动ed)</span>
                  <span>22:00</span>
                </div>
              </div>
            </div>

            {/* Chart 3: Token Consumption */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-700">Token 消耗趋势图 (双底座混合消耗)</h4>
                  <p className="text-[10px] text-slate-400">Gemini-Pro 与 Flash 的累计吞吐占比</p>
                </div>
                <span className="text-[11px] text-indigo-600 font-bold bg-indigo-50 px-1.5 py-0.5 rounded font-mono">1.84B 累计</span>
              </div>
              
              <div className="h-32 bg-slate-50 rounded-lg border border-slate-100 flex items-end justify-center px-2 py-4 relative">
                <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                  <linearGradient id="area-indigo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                  </linearGradient>
                  {/* Pro Token Curve Line */}
                  <path d="M 0 80 Q 20 60, 35 70 T 70 30 T 100 45 L 100 100 L 0 100 Z" fill="url(#area-indigo)" />
                  <path d="M 0 80 Q 20 60, 35 70 T 70 30 T 100 45" fill="none" stroke="#6366f1" strokeWidth="1.5" />
                  {/* Flash Token Curve Line (Faster rise) */}
                  <path d="M 0 95 Q 25 80, 45 40 T 75 14 T 100 8" fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="2,2" />
                </svg>
                <div className="absolute top-2 left-3 flex gap-2 text-[8px] font-mono">
                  <span className="flex items-center gap-0.5 text-indigo-600">■ Gemini Pro</span>
                  <span className="flex items-center gap-0.5 text-emerald-500">─ ─ Gemini Flash</span>
                </div>
                <div className="absolute bottom-1 inset-x-0 px-3 flex justify-between text-[8px] font-mono text-slate-400">
                  <span>周一</span>
                  <span>周二</span>
                  <span>周三</span>
                  <span>周四</span>
                  <span>周日 (今日)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Core access area */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-blue-500" />
              智能体闭环开发 - 核心业务快捷入口
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {[
                { name: '新建智能体', icon: Cpu, dest: 'new-agent', color: 'blue' },
                { name: '低代码编排', icon: Sliders, dest: 'low-code', color: 'sky' },
                { name: '在线调试', icon: Terminal, dest: 'test-debug', color: 'amber' },
                { name: '网络运维监控', icon: Activity, dest: 'monitor-overview', color: 'emerald' },
                { name: '微调本地模型', icon: Sparkles, dest: 'model-train', color: 'purple' },
                { name: '新建知识库', icon: HardDrive, dest: 'knowledge-bases', color: 'teal' },
              ].map((entry, idx) => {
                const Icon = entry.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      if (entry.dest === 'monitor-overview') onNavigateTo('analytics');
                      else if (entry.dest === 'knowledge-bases') onNavigateTo('knowledge-bases');
                      else if (entry.dest === 'model-train') onNavigateTo('model-train');
                      else onNavigateTo(entry.dest);
                    }}
                    className="group border border-slate-100 hover:border-blue-100 p-4 rounded-xl flex flex-col items-center justify-center text-center hover:bg-slate-50/40 hover:shadow-xs transition-all pointer"
                  >
                    <div className="p-2.5 rounded-lg bg-slate-50 text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors mb-2">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold text-slate-700 group-hover:text-blue-950">{entry.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 1.1 Double Grid: Rankings & System Alerts & Operation traces */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Component 1: Rankings area */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 lg:col-span-2 space-y-4">
              <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2">智能应用与大模型调用排行榜</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 智能体调用排行 */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-slate-500 block">智能体 QPS 调用排行</span>
                  {[
                    { name: '电商自助赔付结算机器人', count: '480k', pct: '100%', color: 'bg-blue-500' },
                    { name: '多语出海广告词润色 Agent', count: '320k', pct: '66%', color: 'bg-indigo-500' },
                    { name: '智能合同政策深度解读助手', count: '190k', pct: '40%', color: 'bg-emerald-500' },
                    { name: '敏捷工单分析指派虚拟专家', count: '85k', pct: '18%', color: 'bg-amber-500' }
                  ].map((item, i) => (
                    <div key={i} className="text-xs space-y-1">
                      <div className="flex justify-between font-medium">
                        <span className="text-slate-700">{i+1}. {item.name}</span>
                        <span className="text-slate-500 font-mono font-bold">{item.count}次</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${item.color} rounded-full`} style={{ width: item.pct }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* 模型调用排行 */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-slate-500 block">基底大模型 API 调用量份额</span>
                  {[
                    { name: 'Gemini 1.5 Flash (秒级小模型)', count: '5.2B Tokens', pct: '56%', color: 'bg-emerald-500' },
                    { name: 'Gemini 1.5 Pro (擅长规划/编程)', count: '2.8B Tokens', pct: '30%', color: 'bg-blue-500' },
                    { name: 'Llama-3-70B-Instruct (本地私有)', count: '910M Tokens', pct: '10%', color: 'bg-amber-500' },
                    { name: 'DeepSeek-V3-Chat (英文意图优化)', count: '420M Tokens', pct: '4%', color: 'bg-slate-500' }
                  ].map((item, i) => (
                    <div key={i} className="text-xs space-y-1">
                      <div className="flex justify-between font-medium">
                        <span className="text-slate-700">{item.name}</span>
                        <span className="text-slate-500 font-mono font-semibold">{item.count}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${item.color} rounded-full`} style={{ width: item.pct }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Layout for: 最近创建的智能体 & 最近运行异常 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-600 mb-2.5">最近新创建的智能体</h4>
                  <div className="space-y-2">
                    {[
                      { name: '大宗财报智能解构流 (v1.2)', creator: '赵萌', time: '1小时前', model: 'Gemini 1.5 Pro' },
                      { name: '京东售后理赔自动审核 Agent', creator: '王五', time: '4小时前', model: 'Gemini 1.5 Flash' }
                    ].map((ag, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-50/50 hover:bg-slate-50 border border-slate-100/60 rounded-lg flex justify-between items-center text-xs">
                        <div>
                          <strong className="text-slate-800 font-semibold block">{ag.name}</strong>
                          <span className="text-[10px] text-slate-400">模型: {ag.model} &bull; 创建人: {ag.creator}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono">{ag.time}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-rose-600 mb-2.5 flex items-center gap-1">
                    <AlertOctagon className="w-3.5 h-3.5 text-rose-500" />
                    今日最近运行异常告警 (实时拦截)
                  </h4>
                  <div className="space-y-2">
                    {[
                      { name: '敏感会话安全校验 Agent', err: 'ErrorCode: 504 Gateway Timeout', time: '12分钟前' },
                      { name: '企业报销合规知识库 RAG 流', err: 'PDF Parse error: broken block', time: '2小时前' }
                    ].map((err, idx) => (
                      <div key={idx} className="p-2.5 bg-rose-50/40 border border-rose-100 rounded-lg flex justify-between items-center text-xs">
                        <div>
                          <strong className="text-rose-900 font-semibold block">{err.name}</strong>
                          <span className="text-[10px] text-rose-600 font-mono block font-medium">{err.err}</span>
                        </div>
                        <span className="text-[10px] text-rose-500 font-mono">{err.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Component 2: System resources & Operational logs */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2">系统资源利用率与安全审计</h3>
              
              {/* CPU/GPU Load items */}
              <div className="space-y-3.5">
                {/* CPU */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="flex items-center gap-1 text-slate-600"><Cpu className="w-3.5 h-3.5 text-slate-400" /> CPU 物理计算中心</span>
                    <span className="font-mono text-blue-600">46.5%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full animate-pulse" style={{ width: '46.5%' }} />
                  </div>
                </div>

                {/* GPU (NVIDIA A100/H20) */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="flex items-center gap-1 text-slate-600"><Sliders className="w-3.5 h-3.5 text-orange-400 animate-spin" /> GPU A100/H20 推配池</span>
                    <span className="font-mono text-orange-600">88.2% (高负荷)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500 rounded-full" style={{ width: '88.2%' }} />
                  </div>
                  <div className="text-[9px] text-slate-400">7卡在线推理，1卡正进行 DeepSeek 微调任务。</div>
                </div>

                {/* Memory Capacity */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="flex items-center gap-1 text-slate-600"><HardDrive className="w-3.5 h-3.5 text-slate-400" /> 系统物理运行内存</span>
                    <span className="font-mono text-emerald-600">62.1% (384GB/512GB)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '62.1%' }} />
                  </div>
                </div>
              </div>

              {/* Process recent log audit */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-500 block">最近审计操作日志 (Section 1.1)</span>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {auditLogs.map(log => (
                    <div key={log.id} className="p-2 bg-slate-50 border border-slate-100 rounded text-[11px] space-y-0.5 font-mono">
                      <div className="flex justify-between font-semibold">
                        <span className="text-slate-700">{log.operator}: {log.action}</span>
                        <span className="text-slate-400">{log.time}</span>
                      </div>
                      <div className="flex justify-between text-slate-500 text-[10px]">
                        <span>目标: {log.target}</span>
                        <span className="text-emerald-600 font-bold">{log.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MY TODO LIST SUB-TAB (Section 1.2) */}
      {currentSubTab === 'todo' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-md font-semibold text-slate-900">我的待办总览工作台 (Section 1.2)</h2>
              <p className="text-xs text-slate-500">处理待测试、待发布智能体以及审批和安全告警授权等敏感事务。</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 flex items-center gap-0.5"><Filter className="w-3 h-3" /> 分类过滤:</span>
              <select 
                id="todo-cat-filter"
                value={todoCategoryFilter}
                onChange={e => setTodoCategoryFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-xs rounded p-1 text-slate-700 font-semibold cursor-pointer"
              >
                <option value="All">全部类型待办</option>
                <option value="待测试智能体">待测试智能体</option>
                <option value="待发布智能体">待发布智能体</option>
                <option value="待审批任务">待审批任务</option>
                <option value="待处理告警">待处理告警</option>
                <option value="协同即将到期">即将到期的协同任务</option>
                <option value="待确认权限申请">待确认的权限申请</option>
                <option value="待审核数据资源">待审核数据资源或模型</option>
              </select>
            </div>
          </div>

          {/* Pending Status options tabs */}
          <div className="flex justify-between items-center bg-slate-50 p-2 rounded-xl border border-slate-100">
            <div className="flex bg-slate-200 p-0.5 rounded-lg border border-slate-200/40">
              {['Pending', 'Approved', 'Rejected', 'Done'].map(status => (
                <button
                  key={status}
                  onClick={() => setTodoStatusFilter(status)}
                  className={`px-3 py-1.5 text-xs rounded-md font-semibold transition-all cursor-pointer ${
                    todoStatusFilter === status 
                      ? 'bg-white text-blue-600 shadow-xs scale-102' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {status === 'Pending' ? '排队中待处理' : 
                   status === 'Approved' ? '已通过授权' : 
                   status === 'Rejected' ? '已被打回/拒绝' : '标记已处理'}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono text-slate-400">待办总数: <strong className="text-slate-700">{todos.length}</strong> 项</span>
          </div>

          <div className="space-y-3">
            {todos.filter(t => {
              const matchesStatus = t.status === todoStatusFilter;
              const matchesCategory = todoCategoryFilter === 'All' || t.category === todoCategoryFilter;
              return matchesStatus && matchesCategory;
            }).length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-xs border border-dashed border-slate-100 rounded-xl">
                没有找到选中过滤条件下的待办列表条目。您已经全部完成，做的好！
              </div>
            ) : (
              todos.filter(t => {
                const matchesStatus = t.status === todoStatusFilter;
                const matchesCategory = todoCategoryFilter === 'All' || t.category === todoCategoryFilter;
                return matchesStatus && matchesCategory;
              }).map(todo => (
                <div 
                  key={todo.id} 
                  className={`p-4 rounded-xl border transition-all ${
                    todo.priority === 'High' && todo.status === 'Pending'
                      ? 'border-l-4 border-l-rose-500 border-slate-200 bg-white shadow-2xs'
                      : 'border-slate-200 bg-slate-50/40'
                  } flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        todo.priority === 'High' ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                        todo.priority === 'Medium' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {todo.priority === 'High' ? '高急迫' : todo.priority === 'Medium' ? '中等' : '低'}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded font-mono">
                        {todo.category}
                      </span>
                      <span className="text-[11px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded font-semibold">
                        负责人: 李国华 (系统运维)
                      </span>
                      <span className="text-[11px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded font-mono font-semibold flex items-center gap-0.5">
                        <Clock className="w-3 h-3" /> 截止时间: {todo.deadline}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                      {todo.title}
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      创建时间: {todo.createdAt} &bull; 发起人: {todo.creator}
                    </p>
                  </div>

                  {todo.status === 'Pending' ? (
                    <div className="flex items-center gap-1.5 shrink-0 self-end md:self-auto">
                      <button 
                        onClick={() => {
                          handleTodoAction(todo.id, 'Approved');
                          alert(`已为您一键执行其审批或配置同步。状态已刷新！`);
                        }}
                        className="px-3.5 py-1.5 bg-emerald-600 text-white font-semibold rounded-lg text-xs hover:bg-emerald-700 transition shadow-2xs cursor-pointer flex items-center gap-1"
                      >
                        <Check className="w-3 max-h-3" /> 确认授权
                      </button>
                      <button 
                        onClick={() => {
                          handleTodoAction(todo.id, 'Rejected');
                          alert(`未予授权：已经直接驳回该申请或挂起告警。`);
                        }}
                        className="px-3.5 py-1.5 bg-rose-50 text-rose-600 border border-rose-200 font-semibold rounded-lg text-xs hover:bg-rose-100"
                      >
                        驳回请求
                      </button>
                      <button 
                        onClick={() => alert(`已经委派协同研发专员 Xiaoming.Wang 做前置合规测试评估。`)}
                        className="px-2.5 py-1.5 border border-slate-200 text-slate-500 text-xs rounded-lg hover:bg-slate-50"
                      >
                        委派协同
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs font-semibold shrink-0 self-end md:self-auto flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-slate-400 bg-slate-100">
                      <span>已处理:</span>
                      <span className={
                        todo.status === 'Approved' ? 'text-emerald-600 font-bold' :
                        todo.status === 'Rejected' ? 'text-rose-600 font-bold' : 'text-slate-600'
                      }>
                        {todo.status === 'Approved' ? '审核同意通过' : 
                         todo.status === 'Rejected' ? '被打回驳回' : '标记已完成'}
                      </span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SYSTEM MESSAGES SUB-TAB (Section 1.3) */}
      {currentSubTab === 'messages' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-md font-semibold text-slate-900">核心消息中心与过滤面板 (Section 1.3)</h2>
              <p className="text-xs text-slate-500">平台全链路运行状态、系统告警流、协同邀约、人工审批事务通知。</p>
            </div>
            
            <div className="flex items-center gap-1.5 shrink-0">
              <button 
                onClick={() => setShowChannelModal(true)}
                className="text-xs px-3 py-1.5 bg-slate-150 border border-slate-200 rounded-lg hover:bg-slate-100 text-slate-700 font-semibold transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" /> 渠道分发配置 (WeCom/Mail)
              </button>
              <button 
                onClick={markAllRead}
                className="text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-2xs transition-colors"
              >
                批量全部已读
              </button>
            </div>
          </div>

          {/* Quick Filter */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100/40">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-semibold">消息类型筛选:</span>
              <div className="flex flex-wrap gap-1">
                {[
                  { type: 'all', label: '全部消息' },
                  { type: 'success', label: '部署成功通知' },
                  { type: 'warning', label: '算力告警通知' },
                  { type: 'error', label: '异常打回阻断' },
                  { type: 'info', label: '协同团队消息' },
                ].map(item => (
                  <button
                    key={item.type}
                    onClick={() => setFilterType(item.type)}
                    className={`px-2.5 py-1 rounded text-xs transition font-semibold cursor-pointer ${
                      filterType === item.type 
                        ? 'bg-slate-900 text-white' 
                        : 'bg-slate-200 hover:bg-slate-350 text-slate-600'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              未读数: <strong className="text-rose-500">{messages.filter(m => !m.read).length}</strong> / 累计 {messages.length} 条
            </span>
          </div>

          {/* Active List */}
          <div className="space-y-3">
            {filteredMessages.map(msg => (
              <div 
                key={msg.id} 
                onClick={() => {
                  toggleRead(msg.id);
                  alert(`消息详情: ${msg.content}`);
                }}
                className={`p-4 rounded-xl border cursor-pointer hover:shadow-xs transition-all flex gap-3 ${
                  msg.read ? 'bg-slate-50/40 border-slate-100 text-slate-400' :
                  msg.type === 'error' ? 'bg-rose-50/60 border-rose-200 hover:bg-rose-50' :
                  msg.type === 'warning' ? 'bg-amber-50/60 border-amber-200 hover:bg-amber-50' :
                  msg.type === 'success' ? 'bg-emerald-50/60 border-emerald-200 hover:bg-emerald-50' :
                  'bg-blue-50/60 border-blue-200 hover:bg-blue-50'
                }`}
              >
                {/* Visual Circle Indicator */}
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${
                  msg.read ? 'bg-slate-300' :
                  msg.type === 'error' ? 'bg-rose-500 animate-ping' :
                  msg.type === 'warning' ? 'bg-amber-500' :
                  msg.type === 'success' ? 'bg-emerald-500 animate-bounce' :
                  'bg-blue-500'
                }`} />

                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-center">
                    <h4 className={`text-xs ${msg.read ? 'text-slate-500 font-normal' : 'text-slate-800 font-bold'}`}>
                      {msg.title}
                    </h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] text-slate-400 font-mono">{msg.time}</span>
                      <span className="text-[10px] bg-slate-200 px-1.5 py-0.2 rounded scale-90 text-slate-600">{msg.read ? '已读' : '点击标志已读'}</span>
                    </div>
                  </div>
                  <p className={`text-xs ${msg.read ? 'text-slate-400' : 'text-slate-600'} leading-relaxed`}>
                    {msg.content}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Section 1.3 Channel Settings Modal UI */}
          {showChannelModal && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-2xs flex items-center justify-center z-50 p-4 transition-all animate-fade-in">
              <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                    <Settings className="w-4 h-4 text-blue-500" />
                    消息通知分发渠道设置 (Section 1.3)
                  </h3>
                  <button onClick={() => setShowChannelModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-slate-500 leading-normal">
                  您可以在此随需开启或者拦截消息在其他协同办公网关、邮箱、短信中的分发推送：
                </p>

                <div className="space-y-3 bg-slate-50 p-4 rounded-lg font-medium text-xs text-slate-700">
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-slate-400" /> 电子邮箱推送 (admin@agent.dev)</span>
                    <input 
                      type="checkbox" 
                      checked={channels.email} 
                      onChange={e => setChannels(prev => ({ ...prev, email: e.target.checked }))} 
                      className="accent-blue-500 w-4 h-4 cursor-pointer" 
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-1.5"><MessageSquare className="w-4 h-4 text-slate-400" /> 手机号短信触达 (SMS API 网关)</span>
                    <input 
                      type="checkbox" 
                      checked={channels.sms} 
                      onChange={e => setChannels(prev => ({ ...prev, sms: e.target.checked }))} 
                      className="accent-blue-500 w-4 h-4 cursor-pointer" 
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-1.5"><Sliders className="w-4 h-4 text-slate-400" /> 企业微信/钉钉/WeCom 群机器人</span>
                    <input 
                      type="checkbox" 
                      checked={channels.wecom} 
                      onChange={e => setChannels(prev => ({ ...prev, wecom: e.target.checked }))} 
                      className="accent-blue-500 w-4 h-4 cursor-pointer" 
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-1.5"><Terminal className="w-4 h-4 text-slate-400" /> 外部系统 Webhook 勾子推送 (/api/alert)</span>
                    <input 
                      type="checkbox" 
                      checked={channels.webhook} 
                      onChange={e => setChannels(prev => ({ ...prev, webhook: e.target.checked }))} 
                      className="accent-blue-500 w-4 h-4 cursor-pointer" 
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button 
                    onClick={() => setShowChannelModal(false)}
                    className="px-4 py-2 border border-slate-200 text-xs rounded-lg text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    取消
                  </button>
                  <button 
                    onClick={() => {
                      setShowChannelModal(false);
                      alert('通知渠道已在后端数据库 rules_notif.json 及 API 代理同步就绪！');
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-2xs"
                  >
                    保存配置
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ShuffleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="15 3 21 3 21 9" />
      <polyline points="9 21 3 21 3 15" />
      <line x1="21" x2="14" y1="3" y2="10" />
      <line x1="3" x2="10" y1="21" y2="14" />
    </svg>
  );
}
