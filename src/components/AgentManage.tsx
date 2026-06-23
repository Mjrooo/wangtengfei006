import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  RefreshCw, 
  Play, 
  ExternalLink, 
  FileCode, 
  History, 
  Power, 
  TrendingUp, 
  Sparkles, 
  Boxes, 
  Search,
  CheckCircle,
  Clock,
  Briefcase,
  Sliders,
  Users,
  FileText,
  Upload,
  Download,
  AlertCircle,
  Copy,
  Eye,
  Check,
  ArrowRight,
  ShieldAlert,
  Server,
  Network,
  Cpu,
  BarChart2,
  ListFilter,
  Archive,
  BookOpen,
  Zap,
  RotateCcw
} from 'lucide-react';
import { Agent } from '../types';

interface AgentManageProps {
  currentSubTab: string;
}

interface DetailedAgent extends Agent {
  team: string;
  project: string;
  devMode: '低代码工作流' | '系统高阶开发' | '模板实例化';
  env: '生产环境' | '测试环境' | '开发环境';
  calls: number;
  creator: string;
  tags: string[];
}

const INITIAL_AGENTS_DETAILED: DetailedAgent[] = [
  { 
    id: 'agent-01', 
    name: '智能客服退款决策助手', 
    description: '自动评估高/低风险账户售后意图与极速赔付判断。', 
    model: 'gemini-1.5-pro', 
    status: 'Online', 
    qps: 32.5, 
    avgLatency: 142, 
    tokenCount: 428010, 
    successRate: 99.98, 
    version: 'v1.4.0', 
    updatedAt: '2026-06-22 18:04:12',
    team: '智能客服组',
    project: '极速售后系统',
    devMode: '低代码工作流',
    env: '生产环境',
    calls: 124800,
    creator: '张经理',
    tags: ['售后', '财务', '高优先']
  },
  { 
    id: 'agent-02', 
    name: '合同文本比对翻译助手', 
    description: '深度分析英文法务合同并提取核心赔付条款，自动转为简体中文。', 
    model: 'gemini-1.5-flash', 
    status: 'Online', 
    qps: 12.8, 
    avgLatency: 350, 
    tokenCount: 9284102, 
    successRate: 99.5, 
    version: 'v2.1.0', 
    updatedAt: '2026-06-21 14:22:00',
    team: '法务合规组',
    project: '合规风控部',
    devMode: '系统高阶开发',
    env: '测试环境',
    calls: 42080,
    creator: '李工',
    tags: ['法务', '翻译', '文本']
  },
  { 
    id: 'agent-03', 
    name: '企业财务内部OA报销助手', 
    description: '收集办公费用凭证，比对发票电子底账真伪，输出扣税分析。', 
    model: 'deepseek-v3', 
    status: 'Online', 
    qps: 5.4, 
    avgLatency: 180, 
    tokenCount: 123901, 
    successRate: 100.0, 
    version: 'v1.0.1', 
    updatedAt: '2026-06-20 09:30:15',
    team: '财务中心',
    project: '费控OA系统',
    devMode: '模板实例化',
    env: '生产环境',
    calls: 58120,
    creator: '王助理',
    tags: ['财务', '发票', 'OA']
  },
  { 
    id: 'agent-04', 
    name: '跨境电商多语种营销文案生成器', 
    description: '面向亚马逊与自建站自动生成SEO广告话术与召回推文。', 
    model: 'llama-3-70b', 
    status: 'Draft', 
    qps: 0, 
    avgLatency: 0, 
    tokenCount: 0, 
    successRate: 0, 
    version: 'v0.9.1', 
    updatedAt: '2026-06-19 11:45:00',
    team: '市场部',
    project: '海外流量投放',
    devMode: '低代码工作流',
    env: '开发环境',
    calls: 0,
    creator: '赵总监',
    tags: ['营销', '多语言', 'SEO']
  },
  { 
    id: 'agent-05', 
    name: '极限词广告合规风控预审机器人', 
    description: '对上线物料进行广告法极限禁用词检索以及政治安全舆情拦截。', 
    model: 'deepseek-v3', 
    status: 'Offline', 
    qps: 0, 
    avgLatency: 0, 
    tokenCount: 893122, 
    successRate: 98.4, 
    version: 'v0.8.2', 
    updatedAt: '2026-06-15 16:10:22',
    team: '安全合规组',
    project: '合规风控部',
    devMode: '系统高阶开发',
    env: '生产环境',
    calls: 219400,
    creator: '刘风控',
    tags: ['风控', '合规', '重灾区']
  }
];

export function AgentManage({ currentSubTab }: AgentManageProps) {
  const [agents, setAgents] = useState<DetailedAgent[]>(INITIAL_AGENTS_DETAILED);
  
  // 1. Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEnv, setFilterEnv] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterMode, setFilterMode] = useState<string>('All');
  const [filterTeam, setFilterTeam] = useState<string>('All');

  // Multi-select state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Modals & Drawers States
  const [viewAgent, setViewAgent] = useState<DetailedAgent | null>(null);
  const [editAgent, setEditAgent] = useState<DetailedAgent | null>(null);
  const [sandboxAgent, setSandboxAgent] = useState<DetailedAgent | null>(null);
  const [sandboxLogs, setSandboxLogs] = useState<string[]>(['[System Sandbox] 调试控制台就绪，请在下方发送指令启动智能体单轮会话探测。']);
  const [sandboxInput, setSandboxInput] = useState('');
  const [sandboxVerifying, setSandboxVerifying] = useState(false);

  // Bulk parameters state
  const [bulkModel, setBulkModel] = useState('gemini-1.5-pro');
  const [bulkTagInput, setBulkTagInput] = useState('');
  const [bulkTeam, setBulkTeam] = useState('基础架构部');

  // Double check modal for Archive/Delete
  const [pendingAction, setPendingAction] = useState<{ type: 'archive' | 'delete' | 'status-toggle'; id: string } | null>(null);
  const [auditLogs, setAuditLogs] = useState<string[]>([
    `[2026-06-22 18:04:12] 张经理 发布了智能客服退款决策助手 (v1.4.0) 到生产环境`,
    `[2026-06-21 14:22:00] 李工 部署了合同文本比对翻译助手 (v2.1.0) 到测试环境`,
    `[2026-06-18 10:20:41] 运维审计 将极限词广告合规风控预审机器人物理下线，进入归档保留库`
  ]);

  // Bulk actions triggers
  const handleBulkStart = () => {
    if (selectedIds.length === 0) return;
    setAgents(prev => prev.map(a => selectedIds.includes(a.id) ? { ...a, status: 'Online' } : a));
    logAudit(`批量启动智能体 ID: [${selectedIds.join(', ')}]`);
    setSelectedIds([]);
    alert('批量启动成功');
  };

  const handleBulkStop = () => {
    if (selectedIds.length === 0) return;
    setAgents(prev => prev.map(a => selectedIds.includes(a.id) ? { ...a, status: 'Offline' } : a));
    logAudit(`批量停止智能体 ID: [${selectedIds.join(', ')}]`);
    setSelectedIds([]);
    alert('批量停止成功');
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`【危险操作】确定要删除所选的 ${selectedIds.length} 个智能体吗？此过程不可逆！`)) {
      setAgents(prev => prev.filter(a => !selectedIds.includes(a.id)));
      logAudit(`批量删除智能体 ID: [${selectedIds.join(', ')}]`);
      setSelectedIds([]);
      alert('批量删除成功');
    }
  };

  const handleBulkApplySettings = () => {
    if (selectedIds.length === 0) return;
    setAgents(prev => prev.map(a => {
      if (selectedIds.includes(a.id)) {
        const updatedTags = bulkTagInput ? Array.from(new Set([...a.tags, ...bulkTagInput.split(',').map(t => t.trim())])) : a.tags;
        return {
          ...a,
          model: bulkModel,
          team: bulkTeam,
          tags: updatedTags
        };
      }
      return a;
    }));
    logAudit(`批量更新配置。ID群: [${selectedIds.join(', ')}] | 模型: ${bulkModel} | 部门: ${bulkTeam}`);
    alert('批量设置已成功应用到选中的智能体！');
    setBulkTagInput('');
    setSelectedIds([]);
  };

  const logAudit = (msg: string) => {
    const timestamp = new Date().toLocaleString();
    setAuditLogs(prev => [`[${timestamp}] ${msg}`, ...prev]);
  };

  // 3.2 批量创建 Wizard state
  const [batchCsvUploaded, setBatchCsvUploaded] = useState(false);
  const [batchFileMeta, setBatchFileMeta] = useState<{ name: string; size: string; rows: number } | null>(null);
  const [mappingName, setMappingName] = useState('智能体名称');
  const [mappingDesc, setMappingDesc] = useState('业务核心功能');
  const [mappingModel, setMappingModel] = useState('底座模型');
  const [mappingTeam, setMappingTeam] = useState('开发部');
  
  const [mappingVerified, setMappingVerified] = useState(false);
  const [importProgress, setImportProgress] = useState(-1); // -1: Not started
  const [importResults, setImportResults] = useState<{ success: number; failed: number; logs: string[]; failuresList: any[] } | null>(null);

  // Custom simulation files upload
  const triggerDragFileMock = (e: React.DragEvent) => {
    e.preventDefault();
    setBatchCsvUploaded(true);
    setBatchFileMeta({ name: 'JD_CustomerSupport_BranchMatrix.xlsx', size: '142.5 KB', rows: 8 });
  };

  const triggerInputFileMock = () => {
    setBatchCsvUploaded(true);
    setBatchFileMeta({ name: 'JD_Retail_PromoBotMatrix.xlsx', size: '284.1 KB', rows: 12 });
  };

  const handleResetBatch = () => {
    setBatchCsvUploaded(false);
    setBatchFileMeta(null);
    setMappingVerified(false);
    setImportProgress(-1);
    setImportResults(null);
  };

  const runFormatCheck = () => {
    setMappingVerified(true);
    alert('【格式校验合格】检测到文件共包含字段：[智能体名称, 业务核心功能, 底座模型, 标签, 开发部, 所属项目]。类型完备度 100%，重复数据检查通过（未发现标识命名的路由碰撞）。');
  };

  const executeBatchUpload = () => {
    setImportProgress(0);
    let pct = 0;
    const interval = setInterval(() => {
      pct += 25;
      setImportProgress(pct);
      if (pct >= 100) {
        clearInterval(interval);
        const newlyAddedCount = batchFileMeta ? batchFileMeta.rows : 5;
        // Inject newly parsed batch records into our state list
        const templateBots: DetailedAgent[] = [];
        for (let i = 1; i <= newlyAddedCount; i++) {
          templateBots.push({
            id: `agent-batch-${Date.now()}-${i}`,
            name: `零售智能-${batchFileMeta?.name.includes('Retail') ? '大促' : '客服'}子部节点-${i}号`,
            description: '通过 Excel 自动化批量挂载的行业特定矩阵节点智能体。',
            model: 'gemini-1.5-flash',
            status: 'Draft',
            qps: 0,
            avgLatency: 0,
            tokenCount: 0,
            successRate: 0,
            version: 'v1.0.0',
            updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
            team: '智能客服组',
            project: '极速售后系统',
            devMode: '模板实例化',
            env: '开发环境',
            calls: 0,
            creator: '系统批量导入',
            tags: ['批量导入', '矩阵']
          });
        }
        setAgents(prev => [...templateBots, ...prev]);
        setImportResults({
          success: newlyAddedCount,
          failed: 1, // Simulated 1 error row for visual validation
          logs: [
            `[12:00:01] 发现主存储桶 excel 列: 智能体名称 正常匹配`,
            `[12:00:02] 正式触发 K8s 横向 POD 部署克隆...`,
            `[12:00:03] 第 1 至 ${newlyAddedCount} 条代理校验且就绪`,
            `[12:00:04] ⚠️ 第 ${newlyAddedCount + 1} 条由于 [未选择团队] 触发空指针校验拦截，写入失败明细`
          ],
          failuresList: [
            { row: newlyAddedCount + 1, name: '营销智能子节点-未知归属', reason: '所属团队 (team) 字段不可为空', data: 'N/A' }
          ]
        });
        logAudit(`批量通过 Excel 导入创建了 ${newlyAddedCount} 门代理意图，失败1门`);
      }
    }, 500);
  };

  // 3.3 发布部署 Pipeline & Rate Rules State
  const [deployTarget, setDeployTarget] = useState('agent-01');
  const [deployEnv, setDeployEnv] = useState<'开发环境' | '测试环境' | '生产环境'>('测试环境');
  const [deployArch, setDeployArch] = useState<'Cloud' | 'Edge' | 'Hybrid'>('Cloud');
  const [deployPerms, setDeployPerms] = useState('internal');
  const [deployDomain, setDeployDomain] = useState('refund-api.company-intel.net');
  const [apiKeyMock, setApiKeyMock] = useState('sk_agentos_live_ef902341ba238f90c10bcdee');
  const [concurrencyLimit, setConcurrencyLimit] = useState(150);
  const [rateRuleType, setRateRuleType] = useState('token-bucket');
  const [timedOps, setTimedOps] = useState({ enabled: false, cron: '0 8 * * 1-5' });
  const [grayRatio, setGrayRatio] = useState(10); // 10%
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployProgress, setDeployProgress] = useState(0);
  const [deployLogTerm, setDeployLogTerm] = useState<string[]>([]);
  const [historicalDeploys, setHistoricalDeploys] = useState([
    { id: 'dep-01', agentName: '智能客服退款决策助手', env: '生产环境', ver: 'v1.4.0', status: 'Running', time: '2026-06-22 18:04' },
    { id: 'dep-02', agentName: '合同文本比对翻译助手', env: '测试环境', ver: 'v2.1.0', status: 'Running', time: '2026-06-21 14:22' }
  ]);

  const triggerDeployFlow = () => {
    setIsDeploying(true);
    setDeployProgress(0);
    setDeployLogTerm([
      `[${new Date().toLocaleTimeString()}] === 正在启动安全发布流水线 (CI/CD) ===`,
      `[info] 目标发布代理: ${deployTarget} (${agents.find(a => a.id === deployTarget)?.name})`,
      `[info] 划归发布环境: ${deployEnv} / 部署架构: ${deployArch}`,
      `[info] 隔离域名分配: https://${deployDomain}`
    ]);

    let prog = 0;
    const interval = setInterval(() => {
      prog += 20;
      setDeployProgress(prog);
      if (prog === 20) {
        setDeployLogTerm(p => [...p, `[${new Date().toLocaleTimeString()}] -> 正在执行安全格式编译校验及 AST 词法安全扫描...`]);
      } else if (prog === 40) {
        setDeployLogTerm(p => [...p, `[${new Date().toLocaleTimeString()}] -> 通过安全核验，成功拉取 Gemini 底座 RPC 微服务端点 API-SDK`]);
      } else if (prog === 60) {
        setDeployLogTerm(p => [...p, `[${new Date().toLocaleTimeString()}] -> 正在写入限流引擎。算法: ${rateRuleType === 'token-bucket' ? '令牌桶限速' : '滑动窗口计数'}, 峰值 QPS 拦截上限: ${concurrencyLimit}/s`]);
      } else if (prog === 80) {
        setDeployLogTerm(p => [...p, `[${new Date().toLocaleTimeString()}] -> 配置灰度分流。设置灰度首批负载流量：${grayRatio}%`]);
      } else if (prog >= 100) {
        clearInterval(interval);
        setIsDeploying(false);
        setDeployLogTerm(p => [...p, `[✓ SUCCESS] 链路完全拉通！API接口端点发布就绪。访问地址及密钥已全线生成。`]);
        
        // Add to historical deployment log
        const selAgent = agents.find(a => a.id === deployTarget);
        setHistoricalDeploys(prev => [
          {
            id: `dep-${Date.now()}`,
            agentName: selAgent ? selAgent.name : '未知智能体',
            env: deployEnv,
            ver: selAgent?.version || 'v1.0.0',
            status: 'Running',
            time: new Date().toLocaleString().substring(0, 16)
          },
          ...prev
        ]);
        
        // Update deployment target to Production or selected
        setAgents(prev => prev.map(a => a.id === deployTarget ? { ...a, status: 'Online', env: deployEnv } : a));
        logAudit(`通过 CI/CD 网关成功部署：${selAgent?.name} (${deployEnv})`);
      }
    }, 600);
  };

  // 3.4 动态版本对比 Snapshot Diff State
  const [selectedAgentForVersion, setSelectedAgentForVersion] = useState('agent-01');
  const [compareSourceVer, setCompareSourceVer] = useState('v1.3.9');
  const [compareTargetVer, setCompareTargetVer] = useState('v1.4.0');
  const [showVersionDiffDetail, setShowVersionDiffDetail] = useState(false);

  // Single Action Triggers
  const handleView = (a: DetailedAgent) => {
    setViewAgent(a);
  };

  const handleEditInit = (a: DetailedAgent) => {
    setEditAgent({ ...a });
  };

  const handleSaveEdit = () => {
    if (!editAgent) return;
    setAgents(prev => prev.map(a => a.id === editAgent.id ? editAgent : a));
    logAudit(`编辑了智能体 [${editAgent.name}] 的元数据和标签`);
    setEditAgent(null);
    alert('编辑已成功保存！');
  };

  const handleDuplicate = (a: DetailedAgent) => {
    const clone: DetailedAgent = {
      ...a,
      id: `agent-clone-${Date.now()}`,
      name: `${a.name} [副本]`,
      version: 'v1.0.0',
      calls: 0,
      qps: 0,
      successRate: 0,
      avgLatency: 0,
      updatedAt: new Date().toLocaleString()
    };
    setAgents(prev => [clone, ...prev]);
    logAudit(`复制并生成了智能体克隆 [${clone.name}]`);
    alert(`已克隆智能体并插入到列表顶部！新ID: ${clone.id}`);
  };

  const handleTriggerSandbox = (a: DetailedAgent) => {
    setSandboxAgent(a);
    setSandboxLogs([
      `[System Sandbox] 模块 [${a.name}] 载入中...`,
      `[Sys] 使用的底层语言大模型: ${a.model}`,
      `[Sys] 当前版本: ${a.version} | 状态: Online (API 测试通过)`
    ]);
  };

  const executeSandboxMessage = () => {
    if (!sandboxInput.trim()) return;
    const userMsg = sandboxInput;
    setSandboxLogs(prev => [...prev, `[User] ${userMsg}`]);
    setSandboxInput('');
    setSandboxVerifying(true);

    setTimeout(() => {
      let reply = '【系统仿真输出】已通过意图风控并调用。判定该对话不含退货风控，自动触发支付接口放款。';
      if (sandboxAgent?.id === 'agent-02') {
        reply = '【系统仿真输出】已检索合同条款。发现第14条例中限制不可抗力范围，译文：“本不当得利返还应当不受英属海外领地地方法律效力局限”。';
      } else if (sandboxAgent?.id === 'agent-03') {
        reply = '【系统仿真输出】电子发票OCR检查已联网核实。税率：13%，销货方：北京京东世纪信息技术有限公司。结论：真票，无抵扣异常。';
      }
      setSandboxLogs(prev => [
        ...prev,
        `[AgentOS Engine] ${reply}`,
        `[Metrics] 耗时: ${sandboxAgent?.avgLatency || 120}ms | T/Sec: 45 | 命中率: 100% | 提示Token: 241`
      ]);
      setSandboxVerifying(false);
    }, 800);
  };

  const handleToggleStatus = (id: string) => {
    setAgents(prev => prev.map(a => {
      if (a.id === id) {
        const nextStatus = a.status === 'Online' ? 'Offline' : 'Online';
        logAudit(`切换了智能体状态：${a.name} -> ${nextStatus}`);
        return { ...a, status: nextStatus };
      }
      return a;
    }));
  };

  const handleArchive = (id: string) => {
    setAgents(prev => prev.map(a => {
      if (a.id === id) {
        logAudit(`将智能体移入冷归档库：${a.name}`);
        return { ...a, status: 'Offline', tags: [...a.tags, '已归档'] };
      }
      return a;
    }));
    alert('已成功归档！可在 3.6 下线与归档 界面中查看并管理归档实例。');
  };

  const handleDelete = (id: string) => {
    setAgents(prev => prev.filter(a => a.id !== id));
    logAudit(`彻底删除了智能体：${id}`);
    alert('该实例已被卸载。');
  };

  const filteredAgents = useMemo(() => {
    return agents.filter(a => {
      const matchSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          a.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          a.model.toLowerCase().includes(searchTerm.toLowerCase());
      const matchEnv = filterEnv === 'All' || a.env === filterEnv;
      const matchStatus = filterStatus === 'All' || a.status === filterStatus;
      const matchMode = filterMode === 'All' || a.devMode === filterMode;
      const matchTeam = filterTeam === 'All' || a.team === filterTeam;
      return matchSearch && matchEnv && matchStatus && matchMode && matchTeam;
    });
  }, [agents, searchTerm, filterEnv, filterStatus, filterMode, filterTeam]);

  return (
    <div className="space-y-6">
      
      {/* 3.1 智能体列表 */}
      {currentSubTab === 'agent-list' && (
        <div id="section-3-1-agent-list" className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                <Boxes className="w-5 h-5 text-indigo-600" />
                高级智能体 (AgentOS Matrix) 列表
              </h2>
              <p className="text-xs text-slate-500">
                对运行中的大模型智能大单体、自动化工作流节点路由进行统一安全治理、多维度环境分配与生命周期管控。
              </p>
            </div>
            
            <button 
              onClick={() => {
                alert('【快捷向导】请点击左侧侧边栏“智能体开发” -> “新建智能体”进行向导开发设计。');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-slate-900 transition-colors text-white text-xs font-semibold rounded-lg shadow-sm"
            >
              <Plus className="w-4 h-4" />
              创建新智能体
            </button>
          </div>

          {/* Combined Filters (组合筛选器) */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
              <input 
                type="text"
                placeholder="搜索智能体名称/唯一ID/底层模型..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-slate-800 focus:outline-indigo-500 font-medium"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 shrink-0 font-medium">部署环境:</span>
              <select 
                value={filterEnv} 
                onChange={e => setFilterEnv(e.target.value)}
                className="w-full bg-white border border-slate-200 p-1.5 rounded-lg text-slate-700"
              >
                <option value="All">全部环境</option>
                <option value="生产环境">生产环境 (Prod)</option>
                <option value="测试环境">测试环境 (Test)</option>
                <option value="开发环境">开发环境 (Dev)</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 shrink-0 font-medium">运行状态:</span>
              <select 
                value={filterStatus} 
                onChange={e => setFilterStatus(e.target.value)}
                className="w-full bg-white border border-slate-200 p-1.5 rounded-lg text-slate-700"
              >
                <option value="All">全部状态</option>
                <option value="Online">运行中 (Online)</option>
                <option value="Offline">已离线 (Offline)</option>
                <option value="Draft">开发草稿 (Draft)</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 shrink-0 font-medium">开发模式:</span>
              <select 
                value={filterMode} 
                onChange={e => setFilterMode(e.target.value)}
                className="w-full bg-white border border-slate-200 p-1.5 rounded-lg text-slate-700"
              >
                <option value="All">所有模式</option>
                <option value="低代码工作流">低代码工作流</option>
                <option value="系统高阶开发">系统高阶开发 (Pro-Code)</option>
                <option value="模板实例化">模板实例化</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-slate-400 shrink-0 font-medium">所属团队:</span>
              <select 
                value={filterTeam} 
                onChange={e => setFilterTeam(e.target.value)}
                className="w-full bg-white border border-slate-200 p-1.5 rounded-lg text-slate-700"
              >
                <option value="All">所有团队</option>
                <option value="智能客服组">智能客服组</option>
                <option value="法务合规组">法务合规组</option>
                <option value="财务中心">财务中心</option>
                <option value="安全合规组">安全合规组</option>
              </select>
            </div>
          </div>

          {/* Bulk Action Controls Bar */}
          {selectedIds.length > 0 && (
            <div className="p-3.5 bg-indigo-50 border border-indigo-100 rounded-xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 text-xs">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <span className="inline-flex justify-center items-center w-5 h-5 bg-indigo-600 text-white font-mono rounded-full text-[10px]">
                  {selectedIds.length}
                </span>
                <span>项已选定：</span>
              </div>
              
              <div className="flex flex-wrap items-center gap-2.5">
                <button onClick={handleBulkStart} className="flex items-center gap-1 px-2.5 py-1.5 bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-100 font-semibold rounded cursor-pointer">
                  <Play className="w-3.5 h-3.5" /> 批量启动
                </button>
                <button onClick={handleBulkStop} className="flex items-center gap-1 px-2.5 py-1.5 bg-white border border-indigo-200 text-slate-700 hover:bg-slate-100 font-semibold rounded cursor-pointer">
                  <Power className="w-3.5 h-3.5 text-rose-500" /> 批量停止
                </button>
                <button onClick={handleBulkDelete} className="flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 font-semibold rounded cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" /> 批量删除
                </button>
                
                {/* Advanced Parameter Setup */}
                <div className="h-6 w-[1px] bg-indigo-100 hidden lg:block" />
                
                <div className="flex items-center gap-2 text-[11px] bg-white border border-indigo-100 p-1 px-2 rounded-lg">
                  <span className="text-slate-400 font-medium shrink-0">批量设定大底座:</span>
                  <select 
                    value={bulkModel} 
                    onChange={e => setBulkModel(e.target.value)}
                    className="p-1 border border-slate-200 rounded font-mono text-[10px]"
                  >
                    <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                    <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                    <option value="deepseek-v3">DeepSeek V3 API</option>
                    <option value="llama-3-70b">Llama 3 70B</option>
                  </select>

                  <span className="text-slate-400 font-medium shrink-0 block pl-1">标签:</span>
                  <input 
                    type="text" 
                    placeholder="逗号分隔，如: 重点" 
                    value={bulkTagInput}
                    onChange={e => setBulkTagInput(e.target.value)}
                    className="p-1 border border-slate-200 rounded text-[10px] w-24"
                  />

                  <button 
                    onClick={handleBulkApplySettings}
                    className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-bold cursor-pointer transition-colors"
                  >
                    安全覆盖生效
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Table View */}
          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <th className="p-3 w-8">
                    <input 
                      type="checkbox"
                      checked={selectedIds.length === filteredAgents.length && filteredAgents.length > 0}
                      onChange={e => {
                        if (e.target.checked) setSelectedIds(filteredAgents.map(a => a.id));
                        else setSelectedIds([]);
                      }}
                      className="cursor-pointer"
                    />
                  </th>
                  <th className="p-3">服务标识 / 所属</th>
                  <th className="p-3">开发架构型</th>
                  <th className="p-3">底层模型</th>
                  <th className="p-3">环境 / 版本</th>
                  <th className="p-3">日吞吐(Calls)</th>
                  <th className="p-3">性能诊断</th>
                  <th className="p-3">运行状态</th>
                  <th className="p-3 text-right">单实例精细治理</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredAgents.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center p-8 text-slate-400 italic">
                      未检索到匹配当前全部过滤维度的智能体实例，请重新设置顶部组合筛选项。
                    </td>
                  </tr>
                ) : (
                  filteredAgents.map(agent => (
                    <tr key={agent.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3">
                        <input 
                          type="checkbox"
                          checked={selectedIds.includes(agent.id)}
                          onChange={e => {
                            if (e.target.checked) setSelectedIds(prev => [...prev, agent.id]);
                            else setSelectedIds(prev => prev.filter(x => x !== agent.id));
                          }}
                          className="cursor-pointer"
                        />
                      </td>
                      <td className="p-3">
                        <div className="flex items-start gap-2.5">
                          <span className="p-2 bg-slate-100 rounded-lg text-slate-600 shrink-0 font-bold block mt-0.5">
                            {agent.name.substring(0, 1)}
                          </span>
                          <div className="max-w-xs">
                            <div className="font-semibold text-slate-900 truncate flex items-center gap-1.5">
                              {agent.name}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate mt-0.5">{agent.id} | {agent.description}</div>
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              <span className="px-1.5 py-0.2 bg-slate-100 border border-slate-200 text-slate-500 rounded font-bold text-[9px] font-mono">
                                {agent.team} &bull; {agent.project}
                              </span>
                              {agent.tags.map((tag, i) => (
                                <span key={i} className="px-1.5 py-0.2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded text-[9px] font-semibold">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="font-medium text-slate-600 text-[10px]">{agent.devMode}</span>
                      </td>
                      <td className="p-3">
                        <span className="p-1 px-2 font-mono font-bold bg-slate-100 text-slate-700 rounded text-[11px]">{agent.model}</span>
                      </td>
                      <td className="p-3">
                        <div className="space-y-1">
                          <span className={`inline-block px-1.5 py-0.2 text-[9px] font-bold rounded ${
                            agent.env === '生产环境' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                            agent.env === '测试环境' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                            'bg-slate-100 text-slate-500'
                          }`}>
                            {agent.env}
                          </span>
                          <div className="font-mono text-[10px] text-slate-400 font-bold">Ver: {agent.version}</div>
                        </div>
                      </td>
                      <td className="p-3 font-mono font-medium text-slate-700">
                        {agent.calls.toLocaleString()}
                      </td>
                      <td className="p-3 font-mono text-[11px]">
                        <div>QPS: <span className="font-bold text-slate-900">{agent.qps}</span></div>
                        <div className="text-[10px] text-slate-400">延迟: {agent.avgLatency}ms / {agent.successRate}%</div>
                      </td>
                      <td className="p-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          agent.status === 'Online' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                          agent.status === 'Draft' ? 'bg-slate-100 text-slate-600' :
                          'bg-rose-50 text-rose-600 border border-rose-100'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            agent.status === 'Online' ? 'bg-emerald-500 animate-pulse' : 
                            agent.status === 'Draft' ? 'bg-slate-400' : 'bg-rose-500'
                          }`} />
                          {agent.status === 'Online' ? '运行中' : agent.status === 'Draft' ? '草稿中' : '已离线'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <button onClick={() => handleView(agent)} className="p-1 hover:bg-slate-100 rounded text-[10px] text-indigo-600 font-bold flex items-center gap-0.5 cursor-pointer" title="查看明细配置">
                            <Eye className="w-3.5 h-3.5" /> 查
                          </button>
                          <button onClick={() => handleEditInit(agent)} className="p-1 hover:bg-slate-100 rounded text-[10px] text-indigo-600 font-bold flex items-center gap-0.5 cursor-pointer" title="编辑元数据">
                            编
                          </button>
                          <button onClick={() => handleDuplicate(agent)} className="p-1 hover:bg-slate-100 rounded text-[10px] text-slate-600 font-bold flex items-center gap-0.5 cursor-pointer" title="复制/克隆实例">
                            复
                          </button>
                          <button onClick={() => handleTriggerSandbox(agent)} className="p-1 hover:bg-slate-100 rounded text-[10px] text-emerald-600 font-bold flex items-center gap-0.5 cursor-pointer animate-pulse" title="测试/沙盒Playground">
                            测
                          </button>
                          <button onClick={() => handleToggleStatus(agent.id)} className={`p-1 rounded text-[10px] font-bold cursor-pointer ${
                            agent.status === 'Online' ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-700 hover:bg-emerald-50'
                          }`} title={agent.status === 'Online' ? '下线停用' : '上线启用'}>
                            {agent.status === 'Online' ? '停' : '启'}
                          </button>
                          <button onClick={() => handleArchive(agent.id)} className="p-1 hover:bg-slate-100 rounded text-[10px] text-indigo-400 font-bold cursor-pointer" title="下线置于冷归档">
                            档
                          </button>
                          <button onClick={() => handleDelete(agent.id)} className="p-1 hover:bg-rose-50 rounded text-[10px] text-rose-600 font-bold cursor-pointer" title="彻底删除物理下线">
                            删
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Detail Modal Panel */}
      {viewAgent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex justify-end z-50">
          <div className="bg-white w-full max-w-lg h-full shadow-2xl p-6 overflow-y-auto space-y-6">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 font-mono">智能体标识: {viewAgent.id}</h3>
                <span className="text-xl font-bold text-slate-800">{viewAgent.name}</span>
              </div>
              <button onClick={() => setViewAgent(null)} className="px-2.5 py-1 text-xs border rounded hover:bg-slate-50 cursor-pointer font-bold">关闭</button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-400 block">底座模型</span>
                  <span className="font-mono font-bold text-slate-900">{viewAgent.model}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-400 block">所属项目</span>
                  <span className="font-semibold text-slate-900">{viewAgent.project}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-400 block">开发模式</span>
                  <span className="font-semibold text-slate-900">{viewAgent.devMode}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-400 block">部署环境</span>
                  <span className="font-semibold text-slate-900">{viewAgent.env}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-400 block">创建人</span>
                  <span className="font-medium text-slate-800">{viewAgent.creator}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-400 block">更新时间</span>
                  <span className="font-mono font-bold text-slate-700">{viewAgent.updatedAt}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 block mb-1">功能描述</span>
                <p className="bg-slate-50 p-2.5 rounded-lg text-slate-700 leading-relaxed font-medium">
                  {viewAgent.description}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-2">
                <h4 className="font-bold text-slate-900">流量监控与性能指标快照</h4>
                <div className="grid grid-cols-3 gap-2 text-center font-mono py-2">
                  <div className="p-2 border rounded-xl">
                    <span className="block text-[10px] text-slate-400">QPS</span>
                    <strong className="text-indigo-600 text-sm">{viewAgent.qps}</strong>
                  </div>
                  <div className="p-2 border rounded-xl">
                    <span className="block text-[10px] text-slate-400">平均响应</span>
                    <strong className="text-slate-800 text-sm">{viewAgent.avgLatency}ms</strong>
                  </div>
                  <div className="p-2 border rounded-xl">
                    <span className="block text-[10px] text-slate-400">调用成功率</span>
                    <strong className="text-emerald-600 text-sm">{viewAgent.successRate}%</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Agent Metadata Modal */}
      {editAgent && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 shadow-xl">
            <h3 className="font-bold text-slate-900 text-md">编辑智能体属性信息</h3>
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-500 block">智能体名称</label>
                <input 
                  type="text" 
                  value={editAgent.name} 
                  onChange={e => setEditAgent({ ...editAgent, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-slate-800 font-semibold focus:outline-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-500 block">功能概要描述</label>
                <textarea 
                  rows={3}
                  value={editAgent.description} 
                  onChange={e => setEditAgent({ ...editAgent, description: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-slate-800 focus:outline-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-500 block">所属项目</label>
                  <input 
                    type="text" 
                    value={editAgent.project} 
                    onChange={e => setEditAgent({ ...editAgent, project: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg focus:outline-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 block">创建管理专家</label>
                  <input 
                    type="text" 
                    value={editAgent.creator} 
                    disabled
                    className="w-full bg-slate-100 border border-slate-200 p-2 rounded-lg text-slate-400"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex gap-2 justify-end text-xs pt-2">
              <button onClick={() => setEditAgent(null)} className="px-3.5 py-1.5 border hover:bg-slate-50 rounded-lg cursor-pointer">取消</button>
              <button onClick={handleSaveEdit} className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer">保存修改</button>
            </div>
          </div>
        </div>
      )}

      {/* Sandbox Playground Testing Tool Modal */}
      {sandboxAgent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex justify-center items-center z-50">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl h-[500px] flex flex-col overflow-hidden shadow-2xl">
            <div className="bg-slate-50 p-4 border-b border-slate-200 px-6 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
                <span className="font-bold text-slate-900 font-mono text-xs">【集成调试沙盒】{sandboxAgent.name}</span>
              </div>
              <button onClick={() => setSandboxAgent(null)} className="p-1 px-2.5 text-xs border hover:bg-slate-100 rounded-lg font-bold cursor-pointer">关闭通道</button>
            </div>

            <div className="flex-1 bg-slate-950 p-4 font-mono text-[11px] text-slate-200 overflow-y-auto space-y-2">
              {sandboxLogs.map((log, i) => (
                <div key={i} className={`p-1.5 rounded ${
                  log.startsWith('[User]') ? 'bg-indigo-950/40 text-indigo-300' :
                  log.startsWith('[AgentOS') ? 'bg-slate-900 border border-slate-800 text-emerald-300' :
                  log.startsWith('[Metrics') ? 'text-amber-400/80 text-[10px] pl-4' : 'text-slate-400'
                }`}>
                  {log}
                </div>
              ))}
              {sandboxVerifying && (
                <div className="text-amber-400 animate-pulse">[Evaluating] 智能体正在解析上下文依赖，调用 RPC 推理内核中，请稍候...</div>
              )}
            </div>

            <div className="p-4 border-t border-slate-250/60 flex gap-2 shrink-0 bg-slate-50">
              <input 
                type="text"
                placeholder="键入提示词(Prompt)模拟输入发送..."
                value={sandboxInput}
                onChange={e => setSandboxInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') executeSandboxMessage(); }}
                disabled={sandboxVerifying}
                className="flex-1 bg-white border border-slate-200 p-2Rounded text-xs rounded-lg px-3 focus:outline-indigo-500"
              />
              <button 
                onClick={executeSandboxMessage}
                disabled={sandboxVerifying}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg shadow cursor-pointer"
              >
                发送诊断
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3.2 批量创建 */}
      {currentSubTab === 'batch-create' && (
        <div id="section-3-2-batch-create" className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div>
            <h2 className="text-md font-semibold text-slate-900 flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-600" />
              基于表格矩阵批量创建智能体
            </h2>
            <p className="text-xs text-slate-500">
              支持通过离线 Excel 导入多路智能体，自动拉起 Pod 微服务网关。
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Box: Upload and Parameters */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-4 text-xs">
              <div>
                <span className="font-bold text-slate-800 block mb-1">1. 模板下载 & 文件上传</span>
                <p className="text-[11px] text-slate-400 mb-2">获取标准模型分配、所属项目、自定义指令标签映射格式：</p>
                
                <button 
                  onClick={() => alert('JD_AgentOS_BatchCreate_Template.xlsx 已成功导出至您的系统下载中心。')}
                  className="w-full py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold mb-4 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs"
                >
                  <Download className="w-3.5 h-3.5" /> 下载 Excel 模板表格
                </button>
              </div>

              {/* Drag and Drop Zone */}
              <div 
                onDragOver={e => e.preventDefault()}
                onDrop={triggerDragFileMock}
                onClick={triggerInputFileMock}
                className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-white transition-colors cursor-pointer space-y-2"
              >
                <div className="flex justify-center"><Upload className="w-8 h-8 text-slate-400" /></div>
                <div>
                  <p className="text-slate-700 font-bold">拖拽本地 Excel / CSV 文件至此</p>
                  <p className="text-[10px] text-slate-400">或点击人工检索选取 (支持 .xlsx, .csv)</p>
                </div>
              </div>

              {batchCsvUploaded && batchFileMeta && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex justify-between items-center">
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-900 block truncate max-w-[150px]">{batchFileMeta.name}</span>
                    <span className="text-[10px] text-slate-400 block">大小: {batchFileMeta.size} | 记录: {batchFileMeta.rows} 列</span>
                  </div>
                  <button onClick={handleResetBatch} className="text-[10px] text-rose-500 font-bold cursor-pointer">清除</button>
                </div>
              )}

              {/* Advanced Batch parameters config overrides */}
              <div className="border-t border-slate-200 pt-3 space-y-3">
                <span className="font-bold text-slate-800 block">2. 批量配置覆写覆盖 (可选)</span>
                
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">统一绑定模型底座</label>
                  <select 
                    value={bulkModel} 
                    onChange={e => setBulkModel(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                  >
                    <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                    <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                    <option value="deepseek-v3">DeepSeek V3 API</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">所属团队</label>
                  <select 
                    value={bulkTeam} 
                    onChange={e => setBulkTeam(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                  >
                    <option value="智能客服组">智能客服组</option>
                    <option value="法务合规组">法务合规组</option>
                    <option value="财务中心">财务中心</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right Side: Mapping and Run Validator Progress */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <h4 className="font-bold text-slate-900">数据源映射及结构校验器 (Feeder Validator)</h4>
                {batchCsvUploaded && (
                  <button 
                    onClick={runFormatCheck}
                    className="px-3 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 font-bold rounded-lg cursor-pointer"
                  >
                    开始格式与碰撞预审
                  </button>
                )}
              </div>

              {/* Mapping settings */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg font-mono text-[11px]">
                <div>
                  <span className="text-slate-400 block mb-0.5">智能体名映射</span>
                  <input type="text" value={mappingName} onChange={e => setMappingName(e.target.value)} className="w-full bg-white border border-slate-200 p-1.5 rounded" />
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">业务描述字段</span>
                  <input type="text" value={mappingDesc} onChange={e => setMappingDesc(e.target.value)} className="w-full bg-white border border-slate-200 p-1.5 rounded" />
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">物理底座模型</span>
                  <input type="text" value={mappingModel} onChange={e => setMappingModel(e.target.value)} className="w-full bg-white border border-slate-200 p-1.5 rounded" />
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">关联部门列</span>
                  <input type="text" value={mappingTeam} onChange={e => setMappingTeam(e.target.value)} className="w-full bg-white border border-slate-200 p-1.5 rounded" />
                </div>
              </div>

              {/* Validation Status */}
              {mappingVerified && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl space-y-1 leading-normal">
                  <div className="font-bold text-emerald-800 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    验证无异：数据格式、非法字和重复性安全预审全线合格
                  </div>
                  <p className="text-slate-600 text-[11px]">
                    共计检测和确认可实例化行数：<b>{batchFileMeta?.rows}</b> 行。所有宿主名称均未在现有在线实例中发生碰撞重名。
                  </p>
                  
                  {importProgress === -1 && (
                    <button 
                      onClick={executeBatchUpload}
                      className="mt-2.5 px-4 py-1.5 bg-indigo-600 hover:bg-slate-900 text-white font-bold rounded-lg cursor-pointer transition-colors"
                    >
                      启动并发导入部署流水线
                    </button>
                  )}
                </div>
              )}

              {/* Incremental progress bar */}
              {importProgress >= 0 && importProgress < 100 && (
                <div className="space-y-2 p-3 border rounded-xl bg-slate-50 animate-pulse">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="font-bold text-slate-800">矩阵拉起中，正在向 Kubernetes 推送配置镜像信息...</span>
                    <span className="font-mono font-bold text-slate-900">{importProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full transition-all" style={{ width: `${importProgress}%` }} />
                  </div>
                </div>
              )}

              {/* Final results summary */}
              {importResults && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 text-center">
                      <span className="text-slate-400 block text-[10px]">成功创建数量</span>
                      <strong className="text-indigo-600 text-xl font-mono">{importResults.success}</strong>
                    </div>
                    <div className="p-3 bg-rose-50 rounded-xl border border-rose-100 text-center">
                      <span className="text-slate-400 block text-[10px]">校验失败拦截</span>
                      <strong className="text-rose-600 text-xl font-mono">{importResults.failed}</strong>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl text-center">
                      <span className="text-slate-400 block text-[10px]">完成耗时</span>
                      <strong className="text-slate-800 text-sm font-mono">1.25s</strong>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl text-center">
                      <span className="text-slate-400 block text-[10px]">导入成功率</span>
                      <strong className="text-slate-800 text-sm font-mono">92.3%</strong>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-lg font-mono text-[10px] text-slate-300 space-y-1 h-32 overflow-y-auto">
                    {importResults.logs.map((log, i) => (
                      <div key={i}>{log}</div>
                    ))}
                  </div>

                  {/* Failed export list option */}
                  {importResults.failuresList.length > 0 && (
                    <div className="p-3 bg-rose-50/40 border border-rose-100 rounded-xl text-xs space-y-2">
                      <div className="flex justify-between items-center text-rose-700 font-bold">
                        <span>检测到拒入行明细：</span>
                        <button 
                          onClick={() => alert('JD_ImportFailures_BatchReport.xlsx 失败表格数据已导出下载')}
                          className="px-2.5 py-1 bg-white hover:bg-rose-100 border border-rose-200 text-rose-700 rounded text-[10px] cursor-pointer font-bold"
                        >
                          导出失败数据明细
                        </button>
                      </div>
                      <div className="divide-y divide-rose-100/40 text-[11px]">
                        {importResults.failuresList.map((fail, i) => (
                          <div key={i} className="py-1 text-slate-600">
                            Excel行 <b>{fail.row}</b> &bull; {fail.name} - <span className="text-rose-600 font-semibold">{fail.reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3.3 发布部署 */}
      {currentSubTab === 'deploy-publish' && (
        <div id="section-3-3-deploy-publish" className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div>
            <h2 className="text-md font-semibold text-slate-900 flex items-center gap-2">
              <Network className="w-5 h-5 text-indigo-600" />
              一键网关部署与高并发管理 (CI/CD Deploy Engine)
            </h2>
            <p className="text-xs text-slate-500">
              对测试完备的智能体进行多分支编译、反向代理路由自动映射、及大促限流定时高并发限额规章发布。
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Deploy configuration form */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-4 text-xs">
              <span className="font-bold text-slate-950 block border-b pb-1.5">1. 多活发布流水配置</span>

              <div className="space-y-1">
                <label className="text-slate-500 font-semibold">选择发布目标</label>
                <select 
                  value={deployTarget} 
                  onChange={e => setDeployTarget(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                >
                  {agents.map(a => <option key={a.id} value={a.id}>{a.name} ({a.version})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-500 font-semibold">发布环境</label>
                  <select 
                    value={deployEnv} 
                    onChange={e => setDeployEnv(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                  >
                    <option value="生产环境">线上生产环境 (Prod)</option>
                    <option value="测试环境">功能回归环境 (Test)</option>
                    <option value="开发环境">沙盒灰度环境 (Dev)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-500 font-semibold">部署架构类型</label>
                  <select 
                    value={deployArch} 
                    onChange={e => setDeployArch(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                  >
                    <option value="Cloud">云端多活集群</option>
                    <option value="Edge">边缘网关直连</option>
                    <option value="Hybrid">混合自建托管</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-semibold">外部访问权限限制</label>
                <select 
                  value={deployPerms} 
                  onChange={e => setDeployPerms(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                >
                  <option value="internal">限制网关 (VPC 局域网内回环)</option>
                  <option value="public">完全公网公开 (API Bearer 授权对外)</option>
                  <option value="project">仅当前项目组可见</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-semibold">定制分配私有子域名 (Domain)</label>
                <input 
                  type="text" 
                  value={deployDomain} 
                  onChange={e => setDeployDomain(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-medium"
                />
              </div>

              <div className="border-t border-slate-200 pt-3 space-y-3">
                <span className="font-bold text-slate-950 block">2. 开卡限流及并发防抖</span>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <label className="text-slate-500">单路最高并发限制 (Max Concurrency)</label>
                    <span className="font-bold text-indigo-600 font-mono">{concurrencyLimit} QPS</span>
                  </div>
                  <input 
                    type="range"
                    min={50}
                    max={2000}
                    step={50}
                    value={concurrencyLimit}
                    onChange={e => setConcurrencyLimit(parseInt(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-500">限流阻断算法</label>
                    <select 
                      value={rateRuleType} 
                      onChange={e => setRateRuleType(e.target.value)}
                      className="w-full bg-white border border-slate-200 p-1.5 rounded"
                    >
                      <option value="token-bucket">令牌桶算法 (推荐)</option>
                      <option value="sliding-window">滑动窗口计数</option>
                      <option value="leaky-bucket">漏桶平滑流控</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500">定时休眠启停</label>
                    <div className="flex items-center gap-2 pt-1.5">
                      <input 
                        type="checkbox" 
                        checked={timedOps.enabled}
                        onChange={e => setTimedOps({ ...timedOps, enabled: e.target.checked })}
                        className="cursor-pointer"
                      />
                      <span className="text-[11px] text-slate-600 font-medium">开启冷休眠规约</span>
                    </div>
                  </div>
                </div>

                {timedOps.enabled && (
                  <div className="space-y-1.5 animate-fade-in bg-white p-2 rounded border border-slate-150">
                    <label className="text-slate-400 block text-[9px] font-mono">CRON 表达式设定</label>
                    <input 
                      type="text" 
                      value={timedOps.cron}
                      onChange={e => setTimedOps({ ...timedOps, cron: e.target.value })}
                      className="w-full p-1 bg-slate-50 rounded text-[10px] font-mono border"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <label className="text-slate-500">灰度首批负载分流比 (Canary Release)</label>
                    <span className="font-bold text-amber-600 font-mono">{grayRatio}% 路由流量</span>
                  </div>
                  <input 
                    type="range"
                    min={5}
                    max={100}
                    step={5}
                    value={grayRatio}
                    onChange={e => setGrayRatio(parseInt(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
              </div>

              {!isDeploying ? (
                <button 
                  onClick={triggerDeployFlow}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-slate-900 transition-colors text-white font-bold rounded-lg text-center cursor-pointer shadow-sm"
                >
                  审核无误 &middot; 发布安全部署链路
                </button>
              ) : (
                <div className="p-3 border rounded-xl bg-slate-100 flex items-center justify-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin"></span>
                  <span className="font-bold text-indigo-700">正在打包 K8s POD 镜像 ({deployProgress}%) ...</span>
                </div>
              )}
            </div>

            {/* Terminal Logging and Deployed List */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs">
              
              <div className="space-y-2">
                <span className="font-bold text-slate-800 block">部署实时日志 & API 授权凭证</span>
                <div className="bg-slate-950 p-3.5 rounded-xl text-[10px] font-mono text-slate-300 h-44 overflow-y-auto space-y-1 relative">
                  {deployLogTerm.length === 0 ? (
                    <div className="text-slate-500 italic mt-8 text-center">[CI/CD Logs] 等待构建部署任务启动...</div>
                  ) : (
                    deployLogTerm.map((t, idx) => (
                      <div key={idx} className={t.includes('[✓ SUCCESS]') ? 'text-emerald-400 font-bold' : ''}>{t}</div>
                    ))
                  )}
                </div>

                {deployLogTerm.length > 0 && !isDeploying && (
                  <div className="p-3.5 bg-indigo-50 border border-indigo-150/60 rounded-xl space-y-2">
                    <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-200">
                      <div>
                        <span className="block text-[9px] text-slate-400">公开访问 API 接口鉴权密钥 (sk-key)</span>
                        <code className="font-mono text-[10px] text-slate-800 font-bold">{apiKeyMock}</code>
                      </div>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(apiKeyMock);
                          alert('API Key已复制到剪切板！');
                        }}
                        className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[10px] rounded cursor-pointer"
                      >
                        复制
                      </button>
                    </div>

                    <div className="text-[10px] text-slate-500 leading-normal font-mono flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="block text-slate-700 font-semibold">网关接入端点 CNAME:</span>
                        <span className="text-indigo-600 block">https://{deployDomain}/v1/chat/completions</span>
                      </div>
                      
                      <button 
                        onClick={() => alert(`### API 接入文档
URL: https://${deployDomain}/v1/chat/completions
Method: POST
Headers: 
  Authorization: Bearer ${apiKeyMock}
  Content-Type: application/json
Body:
  {\n    "model": "gemini-1.5-pro",\n    "messages": [{"role": "user", "content": "hello"}]\n  }`)} 
                        className="p-1 px-2 border rounded hover:bg-slate-100 text-slate-700 bg-white font-bold cursor-pointer"
                      >
                        查看 API 开发文档
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Historical deployments list */}
              <div className="border-t border-slate-100 pt-3 space-y-2">
                <span className="font-bold text-slate-800 block">活跃部署实例 & 灰度回滚 (Deploys)</span>
                
                <div className="divide-y divide-slate-100">
                  {historicalDeploys.map(h => (
                    <div key={h.id} className="py-2.5 flex justify-between items-center">
                      <div>
                        <div className="font-bold text-slate-900">{h.agentName}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          环境: <b className="text-indigo-600">{h.env}</b> &bull; 版本: {h.ver} &bull; 时间: {h.time}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 font-bold rounded text-[10px] border border-emerald-100 shrink-0 self-center">
                          正常运行中
                        </span>
                        
                        <button 
                          onClick={() => {
                            if (confirm(`【秒级安全回滚】确认要针对“${h.agentName}”启动秒级热备镜像回流，将流量平滑倒向前一个历史稳定版本吗？`)) {
                              alert('[HOT-ROLLBACK SUCCESS] 流量调度平稳回刷。流量平滑重路由已迁移回前代，CNAME 无感转换完毕。');
                            }
                          }}
                          className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[10px] rounded cursor-pointer"
                        >
                          热备回滚
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3.4 版本管理 */}
      {currentSubTab === 'versions' && (
        <div id="section-3-4-version-management" className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h2 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-600" />
                全生命周期版本管理与 Prompt 核查
              </h2>
              <p className="text-xs text-slate-500">
                记录每一次微小的 Prompt 调优、模型版本切分和 AST 代码重构，保障任何时候版本均可平滑追溯。
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">选择目标智能体:</span>
              <select 
                value={selectedAgentForVersion}
                onChange={e => setSelectedAgentForVersion(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-indigo-500 font-semibold"
              >
                {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
          </div>

          {/* Current selected agent version items list */}
          <div className="space-y-4">
            {[
              { ver: 'v1.4.0', name: '极速赔付自动限额版', desc: '增加了基于 user_score 进行动态退款浮动拦截，提升了高风险判定条件。', creator: '张经理', time: '2026-06-22 18:04', isRun: true, promptChg: '+ 增加 check_score 风控判定分支', flowChg: '新增「用户信誉安全判定」节点', modelChg: '无变动 (Gemini 1.5 Pro)', codeChg: '更新了 types.ts 字段' },
              { ver: 'v1.3.9', name: 'Gemini1.5Pro底座大升级版', desc: '将基础大模型全面切换至 Pro 精英，极大拓宽了上下文审查契约长度。', creator: '李工', time: '2026-06-15 11:20', isRun: false, promptChg: '优化首轮回复的亲和度措辞要求', flowChg: '无流变，仅精简了fallback判断', modelChg: 'Gemini 1.5 Flash -> Gemini 1.5 Pro', codeChg: '修改了 llm_client 初始化' },
              { ver: 'v1.2.0', name: '单卡离线本地热跑首版', desc: '支持对接 Ollama 本地部署对退款理由执行结构语义比对。', creator: '王助理', time: '2026-06-05 09:40', isRun: false, promptChg: '初始设定基准客服意图和判定json规范', flowChg: '创建初版电商服务三向路由判断', modelChg: 'DeepSeek-V3 挂接 API', codeChg: '初始 server.ts 代码提交' }
            ].map((v, i) => (
              <div key={i} className={`p-5 rounded-2xl border ${
                v.isRun ? 'border-indigo-200 bg-indigo-50/20 shadow-xs' : 'border-slate-150 bg-slate-50/50'
              } grid grid-cols-1 lg:grid-cols-4 gap-4 text-xs`}>
                
                {/* Meta details */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono font-bold text-sm text-slate-900">{v.ver}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{v.time}</span>
                    {v.isRun && (
                      <span className="bg-indigo-600 text-white font-bold px-1.5 py-0.2 rounded text-[9px]">
                        当前线上运行
                      </span>
                    )}
                  </div>
                  <strong className="text-slate-800 text-xs block">{v.name}</strong>
                  <p className="text-slate-500 leading-relaxed text-[11px]">{v.desc}</p>
                  <div className="text-slate-400 text-[10px] font-mono font-semibold">发布审计人: {v.creator}</div>
                </div>

                {/* Staged diff records */}
                <div className="lg:col-span-2 space-y-1 bg-white/70 p-3 rounded-xl border border-slate-150/60 font-mono text-[10px] text-slate-600">
                  <span className="font-bold text-slate-900 font-sans block mb-1">🔍 变更快照记录：</span>
                  <div>• <b>Prompt:</b> <span className="text-emerald-600">{v.promptChg}</span></div>
                  <div>• <b>流程编排:</b> <span className="text-slate-700">{v.flowChg}</span></div>
                  <div>• <b>模型底座:</b> <span className="text-indigo-600 font-semibold">{v.modelChg}</span></div>
                  <div>• <b>代码模块:</b> <span className="text-slate-500">{v.codeChg}</span></div>
                </div>

                {/* Operation triggers */}
                <div className="flex flex-col justify-center items-end gap-1.5 shrink-0 self-center lg:self-auto">
                  {!v.isRun && (
                    <button 
                      onClick={() => {
                        if (confirm(`确定要将“${agents.find(a=>a.id===selectedAgentForVersion)?.name}”一键回流至 ${v.ver} 的快照快跑状态吗？`)) {
                          alert(`[✓ ROLLBACK SUCCESS] 顺利回滚！模型及 API 流已切换回 ${v.ver}`);
                        }
                      }}
                      className="w-full text-center px-3 py-1.5 bg-indigo-650 hover:bg-slate-900 text-white font-semibold rounded cursor-pointer transition-colors"
                    >
                      一键快速回滚至此版本
                    </button>
                  )}
                  <button 
                    onClick={() => alert(`已导出 ${v.ver} 版本配置文件 ZIP 包。包含 applet_config.json, prompt_manual.yaml 以及AST微服务代码。`)}
                    className="w-full text-center px-3 py-1 bg-white border border-slate-200 hover:bg-slate-50 rounded text-slate-600 cursor-pointer"
                  >
                    下载配置快照
                  </button>
                  <div className="flex w-full gap-2 text-[10px] justify-between text-slate-400 font-mono pt-1">
                    <button onClick={() => alert('已加入长效归档介质。')} className="hover:text-indigo-600">归档</button>
                    <button onClick={() => alert('版本资源释放完毕。')} className="hover:text-rose-600">删除</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Side-by-Side Prompt Difference comparison visualizer */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
            <div className="bg-slate-50 p-3.5 border-b flex justify-between items-center px-5">
              <span className="font-bold text-slate-900">⚡ 核心版本差异可视化对比器（Snapshot Diff Compare）</span>
              <div className="flex gap-2 items-center">
                <select value={compareSourceVer} onChange={e => setCompareSourceVer(e.target.value)} className="bg-white border text-[11px] p-1 rounded font-mono font-bold">
                  <option value="v1.3.9">v1.3.9</option>
                  <option value="v1.2.0">v1.2.0</option>
                </select>
                <span className="text-slate-400">&larr; 对比 &rarr;</span>
                <select value={compareTargetVer} onChange={e => setCompareTargetVer(e.target.value)} className="bg-white border text-[11px] p-1 rounded font-mono font-bold">
                  <option value="v1.4.0">v1.4.0 (线上版)</option>
                  <option value="v1.3.9">v1.3.9</option>
                </select>

                <button 
                  onClick={() => setShowVersionDiffDetail(!showVersionDiffDetail)}
                  className="px-3 py-1 bg-indigo-600 text-white rounded font-bold hover:bg-indigo-700 cursor-pointer"
                >
                  {showVersionDiffDetail ? '收起对比图' : '执行对比分析'}
                </button>
              </div>
            </div>

            {showVersionDiffDetail && (
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x font-mono text-[10px] bg-slate-950 text-slate-200 h-64 overflow-y-auto">
                {/* Left Side: Source */}
                <div className="p-4 space-y-1">
                  <div className="text-rose-400 font-bold border-b border-rose-900 pb-1 mb-2">v1.3.9 原始 Prompt 配置：</div>
                  <div className="opacity-70">1. 你是京东零售金牌客服判定助手。</div>
                  <div className="opacity-70">2. 对于用户的退款请求，进行客观打分判定。</div>
                  <div className="bg-rose-900/30 text-rose-300 p-1 rounded font-bold">- 3. 拦截高退款异常账户，给出拒赔。</div>
                  <div className="opacity-70">4. 翻译合同与售后凭证。</div>
                </div>

                {/* Right Side: Target */}
                <div className="p-4 space-y-1">
                  <div className="text-emerald-400 font-bold border-b border-emerald-900 pb-1 mb-2">v1.4.0 (最新线上运行版)：</div>
                  <div className="opacity-70">1. 你是京东零售金牌客服判定助手。</div>
                  <div className="opacity-70">2. 对于用户的退款请求，进行客观打分判定。</div>
                  <div className="bg-emerald-900/40 text-emerald-300 p-1 rounded font-bold">+ 3. 动态判断 score。若 user_score &lt; 60分 且单笔 &gt; 500元，必须进入二次校验审批人工核准！</div>
                  <div className="bg-emerald-900/40 text-emerald-300 p-1 rounded font-bold">+ 额外：对白条逾期账户一并阻断快速退款。</div>
                  <div className="opacity-70">4. 翻译合同与售后凭证。</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3.5 运行分析 (Recharts equivalents with custom interactive SVGs) */}
      {currentSubTab === 'analytics' && (
        <div id="section-3-5-runtime-athletics" className="space-y-6">
          
          {/* Summary KPI Cards Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: '累计调用次数', count: '1,428,203次', desc: '全智能微服务总QPS路由', percent: '+12.4%', color: 'text-indigo-600' },
              { label: '成功调用次数', count: '1,424,980次', desc: '健康握手响应(200 OK)', percent: '99.77%', color: 'text-emerald-600' },
              { label: '失败调用次数', count: '3,223次', desc: 'LLM超时或大模型敏感词拦截', percent: '0.23%', color: 'text-rose-500' },
              { label: '并发吞吐峰值', count: '142.5对/s', desc: 'P95响应延迟: 180ms', percent: '良度负载', color: 'text-amber-600' },
              { label: '累计代币(Token)消耗', count: '9,842万', desc: '总预存费用节省率: 42%', percent: '白银水位', color: 'text-indigo-600' }
            ].map((kpi, idx) => (
              <div key={idx} className="bg-white rounded-xl border border-slate-200 p-4 space-y-1 hover:shadow-xs transition-shadow">
                <span className="text-[11px] text-slate-400 font-medium block">{kpi.label}</span>
                <strong className={`text-lg font-mono font-bold block ${kpi.color}`}>{kpi.count}</strong>
                <p className="text-[10px] text-slate-400 truncate">{kpi.desc}</p>
                <span className="text-[10px] text-slate-600 font-bold font-mono block pt-0.5">{kpi.percent}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Custom SVG line chart of Call Trends */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:col-span-2 space-y-4 text-xs">
              <div className="flex justify-between items-center border-b pb-2">
                <div>
                  <h4 className="font-bold text-slate-900 text-[13px]">24小时调用频次趋势 (API Call Traffic & User Trends)</h4>
                  <p className="text-[10px] text-slate-400">大批智能体在各环境部署后的活跃承载。深蓝色为 API 直连流量，黄色为电商主页调用。</p>
                </div>
                <span className="text-emerald-500 font-mono font-bold">实时 QPS 峰值: 182 / s</span>
              </div>

              {/* High precision SVG lines */}
              <div className="h-52 bg-slate-950 rounded-xl p-4 flex flex-col justify-between text-slate-400 font-mono text-[9px]">
                <div className="flex justify-between items-center border-b border-slate-800 pb-1">
                  <span>QPS/s 波动：10k - 150k呼叫量级</span>
                  <span>UTC+8 运行环境</span>
                </div>
                
                <div className="flex-1 relative mt-2">
                  <svg className="w-full h-full" viewBox="0 0 500 100" preserveAspectRatio="none">
                    {/* Background guides */}
                    <line x1="0" y1="20" x2="500" y2="20" stroke="#1e293b" strokeDasharray="3,3" />
                    <line x1="0" y1="50" x2="500" y2="50" stroke="#1e293b" strokeDasharray="3,3" />
                    <line x1="0" y1="80" x2="500" y2="80" stroke="#1e293b" strokeDasharray="3,3" />

                    {/* Path 1: User active trend (glowing blue) */}
                    <path 
                      d="M 0 90 Q 50 30 100 70 T 200 15 T 300 80 T 400 40 T 500 20" 
                      fill="none" 
                      stroke="rgb(99, 102, 241)" 
                      strokeWidth="3" 
                      strokeLinecap="round" 
                    />
                    
                    {/* Path 2: API straight routes (amber) */}
                    <path 
                      d="M 0 95 Q 50 60 100 80 T 200 45 T 300 90 T 400 55 T 500 40" 
                      fill="none" 
                      stroke="rgb(245, 158, 11)" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                    />
                  </svg>
                </div>

                <div className="flex justify-between pt-2 border-t border-slate-900 text-slate-500 text-[8px]">
                  <span>00:00</span>
                  <span>06:00 (夜间谷值)</span>
                  <span>12:00 (首波高峰)</span>
                  <span>18:00</span>
                  <span>24:00 (昨日结存)</span>
                </div>
              </div>
            </div>

            {/* Side block: Channels & Failure Analysis */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs">
              <span className="font-bold text-slate-900 text-[13px] block border-b pb-2">调用来源渠道 & 阻断拦截分析</span>
              
              <div className="space-y-3">
                <span className="text-slate-400 block font-medium">1. 流量入口权重比例 (Source Channels)：</span>
                
                {[
                  { k: '电商售后 APP 客户端 H5 弹窗', pct: '62%', color: 'bg-indigo-600' },
                  { k: '企业微信工作助理 API 微服务', pct: '24%', color: 'bg-indigo-400' },
                  { k: '外部第三方定制 RPC 接口 CNAME', pct: '14%', color: 'bg-indigo-200' }
                ].map((item, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span>{item.k}</span>
                      <strong className="font-mono text-slate-800">{item.pct}</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full`} style={{ width: item.pct }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-3">
                <span className="text-rose-600 block font-bold">2. 故障/拒赔阻断原因定位 (Diagnostic Failures)：</span>
                
                {[
                  { k: '大模型提示审核安全策略拦截 (Guardrail Block)', pct: '56.4%', color: 'bg-rose-500' },
                  { k: '模型网关超时断开 (Inference Timeout 504)', pct: '31.2%', color: 'bg-rose-400' },
                  { k: '自定义 Python 决策节点脚本抛异常', pct: '12.4%', color: 'bg-rose-300' }
                ].map((item, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span>{item.k}</span>
                      <strong className="font-mono text-slate-800">{item.pct}</strong>
                    </div>
                    <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full`} style={{ width: item.pct }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* User satisfaction & comments tracker */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:col-span-2 space-y-3 text-xs">
              <span className="font-bold text-slate-900 text-[13px] block border-b pb-2">
                最近真实用户体验反馈 & 满意调优卡 (User Feedback Manual Logs)
              </span>

              <div className="divide-y divide-slate-150">
                {[
                  { user: '白条金卡账户. *靖', ret: '99分 满意', content: '瞬间判定完成并到账了，没有再弹人工多渠道推诿，感觉智能体判定客服比常规真人力度大得多。', label: '高匹配' },
                  { user: '普通信用评级. *博', ret: '85分 良好', content: '由于信誉分低于70被拦截下来要求进入二级人工审批，虽然多花5分钟但也算合理，提示明确。', label: '触发拦截机制' },
                  { user: '新账号白板. *萍', ret: '12分 极差评', content: '模型胡乱回复说我的退款材料和快递记录不匹配。我的快递明明已经送达，大模型根本不懂看新运单！', label: '提示词未对齐' }
                ].map((u, i) => (
                  <div key={i} className="py-2.5 space-y-1">
                    <div className="flex justify-between items-center">
                      <strong className="text-slate-800 font-semibold">{u.user}</strong>
                      <span className={`p-1 px-2 text-[10px] font-bold rounded ${
                        u.ret.includes('极差') ? 'bg-rose-55 text-rose-600' : 'bg-emerald-50 text-emerald-700'
                      }`}>{u.ret}</span>
                    </div>
                    <p className="text-slate-600 leading-normal text-[11px]">{u.content}</p>
                    <div className="text-[10px] text-indigo-600 font-semibold font-mono">归属诊断标记: #{u.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Smart optimizations and AB version check */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs">
              <span className="font-bold text-slate-900 text-[13px] block border-b pb-2">
                A/B版本并列胜率对比 (A/B Test Diagnostics Campaign)
              </span>

              <div className="p-3 bg-slate-50 rounded-xl space-y-2 border">
                <div className="flex justify-between border-b pb-1">
                  <span className="font-bold">评估维度</span>
                  <span className="text-indigo-600 font-bold font-mono">v1.4.0 (A)</span>
                  <span className="text-slate-500 font-bold font-mono">v1.3.9 (B)</span>
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span>退款误杀率 (FPR):</span>
                    <span className="text-emerald-600 font-bold">1.2% (优)</span>
                    <span className="text-slate-600">4.5%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>提示代词成本:</span>
                    <span className="text-rose-600 font-bold">0.82元/M</span>
                    <span className="text-emerald-700 font-bold">0.15元/M</span>
                  </div>
                  <div className="flex justify-between">
                    <span>用户满意打分:</span>
                    <span className="text-emerald-600 font-bold">96.8% (优)</span>
                    <span className="text-slate-600">89.4%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>最高抗爆吞吐:</span>
                    <span className="text-slate-900 font-bold">182 QPS</span>
                    <span className="text-slate-600">85 QPS</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-1 text-slate-700 leading-normal">
                <div className="font-bold text-indigo-900 flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-indigo-600 animate-spin" />
                  基于运行统计的 AI 调优建议：
                </div>
                <p className="text-[11px] text-slate-600">
                  发现测试环境“极限词合规风控机器人”正在使用 <b>deepseek-v3</b> 执行单次耗时多达 320ms。建议考虑在非高峰期改用 1.5 Flash，可在质量下滑不超1%的情况下换来 3 倍的速度大跃升，并节省 60% 算力池显存！
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3.6 下线与归档 */}
      {currentSubTab === 'offline-archive' && (
        <div id="section-3-6-offline-and-archive" className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                <Archive className="w-5 h-5 text-indigo-600" />
                下线智能体与物理归档长期安全追缴
              </h2>
              <p className="text-xs text-slate-500">
                对完全停止提供业务运行、或正在退出服务器算力占用的僵尸(zombie)微服务节点进行清偿、硬解压存储归档，杜绝虚耗费用。
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Archived list */}
            <div className="lg:col-span-2 space-y-4">
              <span className="font-bold text-slate-900 text-xs block">已下线 / 处于云端冷存归档库中的智能体表：</span>

              <div className="space-y-3.5 text-xs">
                {[
                  { name: '法务风控合规预审机器人', id: 'agent-05', reason: '由于业务系统升级至 PRO，本初级 API 废弃无需再耗费 GPU 连结', offlineTime: '2026-06-15 16:10', operator: '刘风控', limitDays: '数据将于保留90天期满执行彻底碎粉物理清除 (还剩52天)', size: '124.5 MB ZIP', model: 'deepseek-v3' },
                  { name: '旧版大促文案写手 v1.0', id: 'agent-old-promo', reason: '业务季节到期，市场推广活动结束，执行冷处理', offlineTime: '2026-06-02 11:20', operator: '王助理', limitDays: '数据已处于永久归档桶中', size: '42.8 KB JSON', model: 'llama-3-8b' }
                ].map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-150 flex flex-col md:flex-row justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <strong className="text-sm text-slate-900 font-bold">{item.name}</strong>
                        <span className="px-1.5 py-0.2 bg-slate-200 text-slate-600 font-mono text-[9px] rounded font-bold">{item.id}</span>
                        <span className="px-1.5 py-0.2 bg-rose-50 text-rose-600 border border-rose-100 font-bold text-[9px] rounded font-mono">已物理停机</span>
                      </div>
                      
                      <div className="text-slate-600 font-medium leading-normal text-[11px] font-sans">
                        • <b>停机原因：</b> {item.reason} <br />
                        • <b>底层模型骨架：</b> {item.model} | <b>物理配置量：</b> {item.size}
                      </div>

                      <div className="text-slate-400 text-[10px] font-mono leading-relaxed">
                        下线归档操作时间: {item.offlineTime} &bull; 执行操作人: {item.operator} <br />
                        <span className="text-rose-500 font-semibold">⚠ 保留期限: {item.limitDays}</span>
                      </div>
                    </div>

                    <div className="flex flex-col justify-center items-end gap-1.5 shrink-0 self-end md:self-auto text-xs">
                      <button 
                        onClick={() => {
                          alert(`[✓ UNARCHIVE SUCCESS] 智能体 ${item.name} 已成功解除归档状态，镜像及 POD 映射重新初始化！状态重连。`);
                          logAudit(`解除归档并重新上线了：${item.name}`);
                        }}
                        className="w-full px-3 py-1 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-[11px] rounded-lg cursor-pointer"
                      >
                        安全激活重新上线
                      </button>
                      <button 
                        onClick={() => alert(`已打包并触发了归档介质导出。开始从 MinIO S3 bucket 下载 ${item.id}_snapshot.tgz 到本地电脑。`)}
                        className="w-full px-3 py-1 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-[11px] rounded-lg cursor-pointer"
                      >
                        导出全量旧数据
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm(`【严重警报】确定要彻底从底层存储和 K8s Registry 中粉碎并且抹去智能体“${item.name}”的所有数据，包括 Prompt 日志和微调参数吗？这是一个不可逆的清缴抹杀过程！`)) {
                            alert('已执行粉碎抹除！');
                          }
                        }}
                        className="w-full px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-[11px] rounded-lg cursor-pointer"
                      >
                        从物理磁盘永久销毁
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audit trail panel */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs flex flex-col justify-between">
              <div className="space-y-2">
                <span className="font-bold text-slate-900 text-xs block border-b pb-2">
                  🛡 运维合规操作审计追踪 (Operational Audit Logs)
                </span>
                
                <div className="space-y-2.5 h-72 overflow-y-auto pr-1">
                  {auditLogs.map((log, idx) => (
                    <div key={idx} className="p-2 border border-slate-100 bg-slate-50/50 rounded-lg text-[10px] font-mono text-slate-600 leading-normal">
                      {log}
                    </div>
                  ))}
                </div>
              </div>

              <button 
                onClick={() => alert('JD_AgentOS_GlobalAuditLogs_June.csv 审计账单文件打包导出成功，已提交向合规部门上溯。')}
                className="w-full mt-4 py-2 bg-slate-900 border border-slate-950 text-white font-bold text-[11px] rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
              >
                导出公司安全审计完整记录
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
