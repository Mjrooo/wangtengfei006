import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Terminal, 
  Cpu, 
  AlertTriangle, 
  CheckCircle, 
  Trash2, 
  RotateCcw, 
  Settings, 
  Play, 
  SlidersHorizontal,
  ArrowRight,
  TrendingUp,
  Search,
  Bell,
  RefreshCw,
  Server,
  Zap,
  Clock,
  Shield,
  Sliders,
  Sparkles,
  Layers,
  ChevronRight,
  Plus,
  Send,
  SlidersHorizontal as TuningForkIcon,
  Download
} from 'lucide-react';

interface MonitorOpsProps {
  currentSubTab: string;
}

// Data models for Section 7
interface AlertItem {
  id: string;
  source: string;
  message: string;
  severity: 'Critical' | 'Warning';
  time: string;
  cleared: boolean;
  type: string;
  assignedTo: string;
  status: '待确认' | '处理中' | '已排除';
}

interface AlertStrategyItem {
  id: string;
  name: string;
  metric: string;
  threshold: string;
  duration: string;
  severity: 'P0' | 'P1' | 'P2';
  channels: string[];
  status: 'active' | 'inactive';
}

export function MonitorOps({ currentSubTab }: MonitorOpsProps) {
  // 7.4 Alerts List State
  const [alerts, setAlerts] = useState<AlertItem[]>([
    { id: 'al-1', source: 'Node-GPU-K8s-Block-B', message: 'GPU A100 瞬间核心温度超过 78°C 警戒红线点。', severity: 'Warning', time: '12分钟前', cleared: false, type: '过载物理警告', assignedTo: '张强', status: '处理中' },
    { id: 'al-2', source: '智能客服售后助手 (agent-01)', message: '底层财务 RPC API 推理回调超时(250ms)占比激增至 12.5%。', severity: 'Critical', time: '30分钟前', cleared: false, type: '接口超时阻断', assignedTo: '王小明', status: '待确认' },
    { id: 'al-3', source: '知识库 RAG 同步任务', message: '「电商售后与退换政策.pdf」向量割切与分段词解析异常终止。', severity: 'Warning', time: '2小时前', cleared: false, type: '数据索引乱码', assignedTo: '李华', status: '待确认' }
  ]);

  // Logs stream simulator state for 7.6
  const [logStream, setLogStream] = useState<string[]>([
    `[INFO] [${new Date().toLocaleTimeString()}] HTTP GET /api/v1/agents/agent-01 - 200 OK | Latency: 142ms`,
    `[INFO] [${new Date().toLocaleTimeString()}] MILVUS Vector query in "refund_coll" TOPK=3 | Score: 0.9412`,
    `[WARN] [${new Date().toLocaleTimeString()}] NVIDIA A100 GPU core temp reached 74°C`,
    `[INFO] [${new Date().toLocaleTimeString()}] POST /api/v1/inference/gemini-1.5-pro | Token cost - IN: 1.4K OUT: 420`,
    `[ERROR] [${new Date().toLocaleTimeString()}] DB connection to postgresql-master timeout. Retrying in 1.5s...`
  ]);
  const [logSearch, setLogSearch] = useState('');
  const [logLevelFilter, setLogLevelFilter] = useState('ALL');
  const [pauseLogs, setPauseLogs] = useState(false);

  // 7.5 Alert Strategies list
  const [strategies, setStrategies] = useState<AlertStrategyItem[]>([
    { id: 'str-1', name: '大模型推理超时阻断报警', metric: '99分位延迟 (p99 Latency)', threshold: '> 250ms', duration: '连续3分钟', severity: 'P0', channels: ['飞书机器人', '邮件'], status: 'active' },
    { id: 'str-2', name: 'GPU卡槽温度超标降载规则', metric: 'GPU温度峰荷', threshold: '> 74°C', duration: '5分钟内累计', severity: 'P1', channels: ['短信', '钉钉群网关'], status: 'active' },
    { id: 'str-3', name: '数据上传极度乱码预警', metric: 'Parser数据缺失占比', threshold: '> 40%', duration: '单批次', severity: 'P2', channels: ['邮件'], status: 'inactive' }
  ]);
  const [showCreateStrategyModal, setShowCreateStrategyModal] = useState(false);
  const [newStrategyForm, setNewStrategyForm] = useState({
    name: '',
    metric: '99分位延迟 (p99 Latency)',
    threshold: '> 300ms',
    duration: '连续3分钟',
    severity: 'P0' as 'P0' | 'P1' | 'P2',
    channels: ['飞书机器人']
  });

  // 7.7 Operations Tasks status list
  const [opsTasks, setOpsTasks] = useState([
    { id: 'job-1', name: '集团核心向量索引常驻巡检任务', type: '巡检任务', cron: '每2小时自动发起', status: '空闲中', assignee: '张强', lastResult: '正常' },
    { id: 'job-2', name: '冷存MinIO物理磁盘零点异地打包全备份', type: '备份任务', cron: '每天 04:00 自动打包', status: '待执行', assignee: '李华', lastResult: '成功' },
    { id: 'job-3', name: '定期清理 GPU A100 的显存僵尸资源释放器', type: '清理任务', cron: '每 5 分钟扫描一次', status: '运行中', assignee: '系统主线程', lastResult: '已清理僵尸显存 14G' }
  ]);
  const [showCreateOpsTaskModal, setShowCreateOpsTaskModal] = useState(false);
  const [newOpsTaskForm, setNewOpsTaskForm] = useState({
    name: '',
    type: '巡检任务',
    cron: '每2小时自动发起',
    assignee: '张强'
  });

  // 7.8 Tuning Performance recommendations
  const [tuningItems, setTuningItems] = useState([
    { id: 'tune-1', title: '向量尺寸匹配错节导致的相似重载', type: '慢调用瓶颈', desc: '「电商常见政策手册.pdf」原分词向量过大(1024维)，导致RAG召回延迟较高。推荐将其转为 bge-small-zh 嵌入框架(120维)，相似度评估影响仅0.2%，而推理响应可暴增54%！', actionApplied: false, savedMs: '45ms' },
    { id: 'tune-2', title: '高频无意图冗余多轮调用导致的Token消耗', type: '提示词优化', desc: '发现大量用户在使用中频繁口误，例如输入「额」、「那个」无语义词，占用了模型高通长背景。建议在此之前加入 Ingress regex 拦截处理器直接返写，大幅优化算力利用。', actionApplied: false, savedMs: '120ms' }
  ]);

  // Live Auto Scrolling Log generator simulation
  useEffect(() => {
    if (pauseLogs) return;
    const interval = setInterval(() => {
      const types = ['[INFO]', '[INFO]', '[WARN]', '[INFO]', '[ERROR]'];
      const actions = [
        `POST /api/v1/agents/agent-02 - 成功路由交付 | 耗时: 42ms`,
        `MILVUS Vector collection "legal_kb" matching RAG TopK=2 | Score: 0.8912`,
        `GPU temperature spike detected on Node-K8s-Block-A (72°C)`,
        `POST /api/v1/inference/gemini-1.5-pro | tokens IN: 420 OUT: 90`,
        `RPC callback with WeWork pipeline timeout (Gateway Limit 500ms)`
      ];
      const randomIdx = Math.floor(Math.random() * actions.length);
      const level = types[randomIdx];
      const timeNow = new Date().toLocaleTimeString();
      setLogStream(prev => [
        ...prev,
        `${level} [${timeNow}] ${actions[randomIdx]}`
      ].slice(-100)); // Limit entries
    }, 2500);

    return () => clearInterval(interval);
  }, [pauseLogs]);

  // Silence/Clear alarm action
  const handleConfirmAlarm = (id: string, action: 'confirm' | 'resolve' | 'transfer') => {
    setAlerts(prev => prev.map(al => {
      if (al.id === id) {
        if (action === 'confirm') return { ...al, status: '处理中' };
        if (action === 'resolve') return { ...al, status: '已排除', cleared: true };
        if (action === 'transfer') return { ...al, status: '处理中', assignedTo: '李华' };
      }
      return al;
    }));
    alert(`【警网回应流】已将此警示标记为: [${action === 'confirm' ? '处理中' : action === 'resolve' ? '警报排除并恢复' : '转交李华处理'}]。`);
  };

  const handleCreateStrategySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStrategyForm.name) return;
    const ns: AlertStrategyItem = {
      id: `str-${strategies.length + 1}`,
      name: newStrategyForm.name,
      metric: newStrategyForm.metric,
      threshold: newStrategyForm.threshold,
      duration: newStrategyForm.duration,
      severity: newStrategyForm.severity,
      channels: newStrategyForm.channels,
      status: 'active'
    };
    setStrategies(prev => [...prev, ns]);
    setShowCreateStrategyModal(false);
    setNewStrategyForm({ name: '', metric: '99分位延迟 (p99 Latency)', threshold: '> 300ms', duration: '连续3分钟', severity: 'P0', channels: ['飞书机器人'] });
    alert('【安全报警规则】已持久部署，立刻挂接边缘 K8s API 网盾处理器。');
  };

  const handleCreateOpsTask = (e: React.FormEvent) => {
    e.preventDefault();
    if(!newOpsTaskForm.name) return;
    const nt = {
      id: `job-${opsTasks.length + 1}`,
      name: newOpsTaskForm.name,
      type: newOpsTaskForm.type,
      cron: newOpsTaskForm.cron,
      status: '待执行',
      assignee: newOpsTaskForm.assignee,
      lastResult: '尚未启动'
    };
    setOpsTasks(prev => [...prev, nt]);
    setShowCreateOpsTaskModal(false);
    setNewOpsTaskForm({ name: '', type: '巡检任务', cron: '每2小时自动发起', assignee: '张强' });
    alert('【运维Cron挂置】定时自动任务连接成功，正在由 K8s cronjobctl 集群拉载。');
  };

  // Filter standard log levels
  const filteredLogs = logStream.filter(line => {
    const matchesSearch = line.toLowerCase().includes(logSearch.toLowerCase());
    const matchesLevel = logLevelFilter === 'ALL' || line.includes(`[${logLevelFilter}]`);
    return matchesSearch && matchesLevel;
  });

  return (
    <div className="space-y-6">
      
      {/* 7.1 MONITOR OVERVIEW (监控总览) */}
      {currentSubTab === 'monitor-overview' && (
        <div className="space-y-6">
          
          {/* NOC overall physical health meters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-semibold">
            <div className="bg-white rounded-xl border p-5 shadow-3xs space-y-3">
              <span className="text-slate-400 block font-bold">集群服务可用率 (SLA SLA)</span>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-6 h-6 text-emerald-500" />
                <span className="text-xl font-extrabold text-slate-800 font-mono">99.98%</span>
              </div>
              <span className="text-[10px] text-slate-450 block font-normal">本月连续开通 24 天物理在线无宕机记录</span>
            </div>

            <div className="bg-white rounded-xl border p-5 shadow-3xs space-y-3">
              <span className="text-slate-400 block font-bold">推理中枢平均响应速度 (Avg Latency)</span>
              <div className="flex items-center gap-2">
                <Activity className="w-6 h-6 text-blue-600 animate-pulse" />
                <span className="text-xl font-extrabold text-slate-800 font-mono">142 毫秒</span>
              </div>
              <span className="text-[10px] text-blue-600 block font-normal">多路 RAG + TopK 分段混合相似重度检索全包</span>
            </div>

            <div className="bg-white rounded-xl border p-5 shadow-3xs space-y-3">
              <span className="text-slate-400 block font-bold">在线活跃模型 QPS（并发峰荷）</span>
              <div className="space-y-1">
                <span className="text-xl font-extrabold text-slate-900 font-mono block">42.5 / 秒</span>
                <span className="text-[10px] text-slate-400 block font-normal flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> 24h 高峰QPS吞吐点达到84.0次每秒
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl border p-5 shadow-3xs space-y-3">
              <span className="text-slate-400 block font-bold">警戒中的物理故障警报</span>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-red-500 animate-bounce" />
                <span className="text-xl font-extrabold text-red-600 font-mono">
                  {alerts.filter(a => !a.cleared).length} 项警讯
                </span>
              </div>
              <span className="text-[10px] text-red-600 block font-bold">需要立即响应的 P0 拦截限制事件: {alerts.filter(a => !a.cleared && a.severity === 'Critical').length} 组</span>
            </div>
          </div>

          {/* Physical Cluster Core Load Matrix */}
          <div className="bg-white rounded-xl border p-6 space-y-5">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">K8s服务器物理网格与GPU卡温矩阵</h3>
              <p className="text-xs text-slate-500">直观反应大算力微调和RAG吞吐阶段，各存储、推理单元的物理负载占用。</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 bg-slate-50/50 p-5 rounded-2xl border text-xs">
              <div className="space-y-2">
                <span className="font-bold text-slate-700 block flex items-center gap-1.5"><Server className="w-4 h-4 text-slate-450" /> K8s-Agent-Cluster-A (推理主卡槽池)</span>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full" style={{ width: '74%' }} />
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                  <span>CPU 负载: 74%</span>
                  <span>128 物理核</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-slate-700 block flex items-center gap-1.5"><Cpu className="w-4 h-4 text-slate-450" /> NVIDIA GeForce A100 GPU (显存容量)</span>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full" style={{ width: '61%' }} />
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                  <span>显存核心占用: 61%</span>
                  <span>已锁定 312 GB / 512 GB GDDR6</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-slate-700 block flex items-center gap-1.5"><Shield className="w-4 h-4 text-slate-450" /> MinIO 网络存储盘已用容量占比</span>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: '14.2%' }} />
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                  <span>总存储余量: 8.58 TB</span>
                  <span>10.0 TB 已切片 (14.2%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7.2 GRANULAR AGENT MONITOR (智能体监控) */}
      {currentSubTab === 'monitor-agents' && (
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <div>
            <h2 className="text-md font-bold text-slate-900">分部/分舵 智能体耗散指标 (Agent Monitor)</h2>
            <p className="text-xs text-slate-500">展现当前在线运行具体智能大模型应用的并发量、请求吞吐比例及所耗资金Token费用分配表。</p>
          </div>

          <div className="overflow-x-auto border border-slate-150 rounded-xl text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-550 font-semibold">
                  <th className="p-3">应用ID</th>
                  <th className="p-3">智能体服务名称</th>
                  <th className="p-3">负载物理卡组槽</th>
                  <th className="p-3">今日API请求总量</th>
                  <th className="p-3">耗散 1.5-Pro Token 成本</th>
                  <th className="p-3">整体可用率 (Uptime)</th>
                  <th className="p-3 text-right">健康状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {[
                  { id: 'agent-01', name: '智能客服退款自动合并审核助手', slot: 'GPU-ClusterA-A100_01', request: '42,501 次', cost: '$4.28', uptime: '99.98%', status: '正常运行' },
                  { id: 'agent-02', name: '金牌合同翻译比对与敏感拦截', slot: 'GPU-ClusterA-A100_02', request: '1,202 次', cost: '$11.60', uptime: '100.0%', status: '正常运行' },
                  { id: 'agent-03', name: '企业内部差旅OA审核机器人', slot: 'CPU-SharedNode-B', request: '124,980 次', cost: '$0.84', uptime: '99.95%', status: '正常运行' }
                ].map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-mono text-slate-500 font-bold">{item.id}</td>
                    <td className="p-3 font-bold text-slate-900">{item.name}</td>
                    <td className="p-3 font-mono text-slate-800">{item.slot}</td>
                    <td className="p-3 font-mono">{item.request}</td>
                    <td className="p-3 font-mono font-bold text-blue-600">{item.cost}</td>
                    <td className="p-3 font-mono font-bold text-slate-600">{item.uptime}</td>
                    <td className="p-3 text-right">
                      <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-150 px-2 py-0.5 rounded-full font-bold text-[9px]">
                        ● {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 7.3 CLUSTER RESOURCES (集群监控) */}
      {currentSubTab === 'monitor-cluster' && (
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <div>
            <h2 className="text-md font-bold text-slate-900">边缘及核心 K8s 物理集群节点监控板</h2>
            <p className="text-xs text-slate-500">直观监控底盘机器显存与数据宽带吞吞流量，系统会自动针对过载卡片进行自动报警拦截动作。</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 font-mono text-xs">
            {[
              { id: 'k8s-node-compute-01', type: 'GPU高性能推理网格', cpuload: '81%', ram: '142GB/256GB', gpu: '62%', bandwidth: '4.2 Gbps', status: 'Healthy' },
              { id: 'k8s-node-compute-02', type: '微调及Alpaca SFT负载器', cpuload: '32%', ram: '80GB/256GB', gpu: '0% (空闲等待)', bandwidth: '124 Mbps', status: 'Healthy' },
              { id: 'k8s-db-vector-master', type: 'Milvus 与 Postgres 核心镜像', cpuload: '12%', ram: '14GB/64GB', gpu: '不涉及', bandwidth: '1.2 Gbps', status: 'Healthy' }
            ].map(node => (
              <div key={node.id} className="p-5 border bg-slate-50/50 rounded-2xl space-y-2.5">
                <span className="font-bold text-slate-900 font-sans block">{node.id}</span>
                <span className="text-[10px] bg-slate-100 text-slate-600 font-sans p-1 rounded font-semibold">{node.type}</span>
                <div className="space-y-1 text-slate-600 pt-1">
                  <div>核心CPU负载: <strong className="text-slate-800">{node.cpuload}</strong></div>
                  <div>物理RAM内存: <strong className="text-slate-800">{node.ram}</strong></div>
                  <div>GPU显卡瞬时: <strong className="text-indigo-600 font-bold">{node.gpu}</strong></div>
                  <div>出口网卡带宽: <strong className="text-slate-800">{node.bandwidth}</strong></div>
                  <div className="text-right pt-2 border-t mt-2">
                    <span className="text-[9px] bg-emerald-100 text-emerald-800 rounded px-1.5 font-bold font-sans">在线运转正常</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7.4 ACTIVE ALERTS HUB (告警中心) */}
      {currentSubTab === 'alert-center' && (
        <div className="bg-white rounded-xl border p-6 space-y-5">
          <div className="border-b pb-3">
            <h2 className="text-md font-bold text-slate-900">实时故障警示响应中枢 (Alerts Bureau)</h2>
            <p className="text-xs text-slate-500">对于捕获到的运行超时、GPU过载等异常进行实时干预，支持静音、派发处理或自动平滑熔断降级。</p>
          </div>

          <div className="space-y-3">
            {alerts.filter(al => !al.cleared).length === 0 ? (
              <span className="text-slate-400 italic text-xs block p-6 text-center border bg-slate-50/50 rounded-xl">✓ 当前没有处于活动状态的触发警报信息。运维平安！</span>
            ) : (
              alerts.filter(al => !al.cleared).map(alert => (
                <div key={alert.id} className={`p-4 rounded-xl border flex flex-col md:flex-row justify-between md:items-center gap-4 text-xs ${
                  alert.severity === 'Critical' 
                    ? 'border-l-4 border-l-red-500 bg-red-50/20 border-red-200' 
                    : 'border-l-4 border-l-amber-500 bg-amber-50/20 border-amber-200'
                }`}>
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded font-bold text-[9px] ${
                        alert.severity === 'Critical' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {alert.severity === 'Critical' ? 'P0 P0 高危阻断' : 'P1 警告关注'}
                      </span>
                      <span className="font-mono text-slate-400 text-[10px]">{alert.time} &bull; 故障源: {alert.source}</span>
                    </div>
                    <p className="font-bold text-slate-900 leading-normal font-sans">{alert.message}</p>
                    <div className="text-[10px] text-slate-450">警讯类型: {alert.type} &bull; 当前派发担岗人: <strong className="text-slate-700">{alert.assignedTo}</strong></div>
                  </div>

                  <div className="flex gap-2 shrink-0 md:self-auto self-end">
                    <button 
                      onClick={() => handleConfirmAlarm(alert.id, 'transfer')}
                      className="px-2.5 py-1 bg-white hover:bg-slate-100 font-bold rounded border text-slate-700"
                    >
                      转派指派
                    </button>
                    <button 
                      onClick={() => handleConfirmAlarm(alert.id, 'confirm')}
                      className="px-2.5 py-1 bg-white hover:bg-slate-100 font-bold rounded border text-slate-750"
                    >
                      开始排查
                    </button>
                    <button 
                      onClick={() => handleConfirmAlarm(alert.id, 'resolve')}
                      className="px-3 py-1 bg-slate-900 hover:bg-black text-white font-bold rounded-lg cursor-pointer"
                    >
                      排除/静音
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 7.5 ALERTING STRATEGY (告警策略编辑架) */}
      {currentSubTab === 'alert-strategy' && (
        <div className="bg-white rounded-xl border p-6 space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-md font-bold text-slate-900">自动化系统通知警告预设定策略 (Alert Policy)</h2>
              <p className="text-xs text-slate-500">当遇到超时或故障比超限时，最快在几秒内拉爆飞书及短信群机器人预警通道。</p>
            </div>
            
            <button 
              id="btn-create-strategy"
              onClick={() => setShowCreateStrategyModal(true)}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 制定全新的报警策略
            </button>
          </div>

          <div className="space-y-3">
            {strategies.map(str => (
              <div key={str.id} className="p-4 bg-slate-50 border rounded-2xl flex items-center justify-between text-xs gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded font-mono font-bold text-[9px] ${
                      str.severity === 'P0' ? 'bg-red-100 text-red-700' : 'bg-slate-150 text-slate-650'
                    }`}>
                      级别 {str.severity}
                    </span>
                    <span className="font-bold text-slate-900">{str.name}</span>
                  </div>
                  <div className="text-[10px] text-slate-450 block font-mono">
                    监控范围: {str.metric} &bull; 命中阀值: <strong className="text-slate-800">{str.threshold}</strong> &bull; 持续限值: {str.duration}
                  </div>
                  <div className="text-[10px] text-slate-400">分流投递网关: {str.channels.join(' 与 ')}</div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setStrategies(prev => prev.map(s => s.id === str.id ? { ...s, status: s.status === 'active' ? 'inactive' : 'active' } : s));
                    }}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                      str.status === 'active' ? 'bg-blue-50 text-blue-700' : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {str.status === 'active' ? '策略正在生效' : '策略已休止'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {showCreateStrategyModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
              <form onSubmit={handleCreateStrategySubmit} className="bg-white rounded-2xl p-6 border w-full max-w-md space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-sm font-bold text-slate-900">配置新报警规则策略</h3>
                  <button type="button" onClick={() => setShowCreateStrategyModal(false)} className="text-slate-400">&times;</button>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <label className="text-slate-600 block">规则说明名称</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. 财务模型超时秒断规则"
                      value={newStrategyForm.name}
                      onChange={e => setNewStrategyForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-slate-50 border p-2 rounded focus:outline-blue-500 font-sans"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-slate-600 block">监控核心指标</label>
                      <select 
                        value={newStrategyForm.metric}
                        onChange={e => setNewStrategyForm(prev => ({ ...prev, metric: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded"
                      >
                        <option value="99分位延迟 (p99 Latency)">99分位延迟 (p99 Latency)</option>
                        <option value="模型单次 Token 吞吐过载">模型单次 Token 吞吐过载</option>
                        <option value="安全红线违规扫描数">安全红线违规扫描数</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-600 block">命中高警戒阈值</label>
                      <input 
                        type="text" 
                        required
                        value={newStrategyForm.threshold}
                        onChange={e => setNewStrategyForm(prev => ({ ...prev, threshold: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded font-mono"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1 text-xs">
                  <button type="button" onClick={() => setShowCreateStrategyModal(false)} className="px-3 py-1.5 border rounded">取消</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold">部署规则并生效</button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* 7.6 LOGS SYSTEM (日志中心) */}
      {currentSubTab === 'logs' && (
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-3">
            <div>
              <h2 className="text-md font-bold text-slate-900">物理容器实时滚动系统日志中控 (Standard IO Streams)</h2>
              <p className="text-xs text-slate-500">统一抓取各大模型代理、向量数据库、外部网卡的回调及日志标准审计流。</p>
            </div>

            <div className="flex items-center gap-2 text-xs shrink-0">
              <select 
                value={logLevelFilter} 
                onChange={e => setLogLevelFilter(e.target.value)}
                className="bg-white hover:bg-slate-50 border font-bold p-1.5 rounded-lg cursor-pointer"
              >
                <option value="ALL">全部级别流 (Full Log)</option>
                <option value="INFO">仅 INFO INFO 业务行为</option>
                <option value="WARN">仅 WARN 警戒日志</option>
                <option value="ERROR">仅 ERROR 崩溃挂阻断</option>
              </select>

              <button 
                onClick={() => setPauseLogs(!pauseLogs)}
                className={`px-3 py-1.5 border rounded-lg transition font-semibold font-mono ${
                  pauseLogs ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-705'
                }`}
              >
                {pauseLogs ? '继续滚屏(▶)' : '已暂停(⏸)'}
              </button>
              <button 
                onClick={() => setLogStream([])}
                className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-lg cursor-pointer"
              >
                一键除盘
              </button>
            </div>
          </div>

          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input 
              type="text" 
              placeholder="搜索日志关键字，例如 'POST', 'timeout', 'gemini'..."
              value={logSearch}
              onChange={e => setLogSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Code/terminal viewport */}
          <div className="bg-slate-950 rounded-2xl p-4 h-80 overflow-y-auto font-mono text-[11px] text-slate-300 space-y-1.5 leading-relaxed border shadow-inner select-text">
            {filteredLogs.length === 0 ? (
              <span className="text-slate-500 italic block py-4 text-center">当前没有匹配检索的物理日志日志流。正在滚屏等待...</span>
            ) : (
              filteredLogs.map((log, i) => (
                <div key={i} className={
                  log.includes('[ERROR]') ? 'text-red-500 font-bold bg-red-950/20 px-1 rounded' :
                  log.includes('[WARN]') ? 'text-amber-400 bg-amber-950/20 px-1 rounded' : 'text-slate-300'
                }>
                  &bull; {log}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 7.7 MAINTENANCE CRON TASKS (运维任务) */}
      {currentSubTab === 'ops-tasks' && (
        <div className="bg-white rounded-xl border p-6 space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-md font-bold text-slate-900">自动巡检巡回与磁盘归纳任务 (Cron Task scheduler)</h2>
              <p className="text-xs text-slate-500">部署自动定时脚本，监控 Milvus 缓存、或在凌晨自动向冷存 MinIO 执行磁盘压缩备份演练。</p>
            </div>
            
            <button 
              id="btn-create-ops-task"
              onClick={() => setShowCreateOpsTaskModal(true)}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 增加全新定时任务
            </button>
          </div>

          <div className="space-y-3">
            {opsTasks.map(task => (
              <div key={task.id} className="p-4 bg-slate-50 border rounded-xl flex items-center justify-between text-xs gap-4 font-mono">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-slate-200 text-slate-700 font-sans p-1 rounded font-semibold">{task.type}</span>
                    <strong className="font-bold text-slate-950 font-sans">{task.name}</strong>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    运行周期(Cron): <strong className="text-slate-800">{task.cron}</strong> &bull; 责任人: {task.assignee}
                  </div>
                  <div className="text-[10px] text-slate-400">最近执行成果反馈: <span className="font-bold text-emerald-600">{task.lastResult}</span></div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded font-sans font-bold text-[10px] ${
                    task.status === '运行中' ? 'bg-blue-100 text-blue-800 animate-pulse' : 'bg-slate-200 text-slate-600'
                  }`}>{task.status}</span>
                  
                  <button 
                    onClick={() => {
                      alert(`【强制立刻运行】运维任务: [${task.name}] 已经强制发出调度，通常在 5s 内在物理容器开始运行排障。`);
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 border text-slate-750 font-sans font-semibold rounded cursor-pointer"
                  >
                    强制开始
                  </button>
                </div>
              </div>
            ))}
          </div>

          {showCreateOpsTaskModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
              <form onSubmit={handleCreateOpsTask} className="bg-white rounded-2xl p-6 border w-full max-w-sm space-y-4 shadow-xl">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-sm font-bold text-slate-900">配置新 Cron 运维任务</h3>
                  <button type="button" onClick={() => setShowCreateOpsTaskModal(false)} className="text-slate-400">&times;</button>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <label className="text-slate-600 block">运维工作任务说明</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. 差旅向量缓存每周擦除任务"
                      value={newOpsTaskForm.name}
                      onChange={e => setNewOpsTaskForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-slate-50 border p-2 rounded focus:outline-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-slate-600 block">任务类型分类</label>
                      <select 
                        value={newOpsTaskForm.type}
                        onChange={e => setNewOpsTaskForm(prev => ({ ...prev, type: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded"
                      >
                        <option value="巡检任务">健康巡检</option>
                        <option value="备份任务">物理冷备</option>
                        <option value="清理任务">缓存/碎片擦除</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-600 block">Cron 定时表达式</label>
                      <input 
                        type="text"
                        required
                        value={newOpsTaskForm.cron}
                        onChange={e => setNewOpsTaskForm(prev => ({ ...prev, cron: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded font-mono"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1 text-xs">
                  <button type="button" onClick={() => setShowCreateOpsTaskModal(false)} className="px-3 py-1.5 border rounded">取消</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold">挂靠 Cron 定时任务</button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* 7.8 PERFORMANCE TUNING (性能优化向导) */}
      {currentSubTab === 'performance-tune' && (
        <div className="bg-white rounded-xl border p-6 space-y-5">
          <div>
            <h2 className="text-md font-bold text-slate-900">大模型推理调优及 Prompt 慢分析向导 (Profiler)</h2>
            <p className="text-xs text-slate-500">检测出阻碍模型推理、过多浪费 RAG Token 或相似度偏差的提示词，并提供一击优化建议。</p>
          </div>

          <div className="space-y-4">
            {tuningItems.map(item => (
              <div key={item.id} className="p-4 bg-slate-50 hover:bg-slate-50 border rounded-2xl text-xs space-y-3 leading-relaxed">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-500" />
                    调优意见: {item.title}
                  </span>
                  
                  <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold p-1 rounded font-mono">预计可节约开销: - {item.savedMs}</span>
                </div>

                <p className="text-slate-600">{item.desc}</p>

                {/* Confirm actions */}
                <div className="flex justify-end gap-2 pt-1 border-t border-slate-200/60 text-[11px] font-sans">
                  {item.actionApplied ? (
                    <span className="text-emerald-600 font-bold flex items-center gap-1"><CheckCircle className="w-4 h-4" /> 调优已自动回融入代码</span>
                  ) : (
                    <button 
                      onClick={() => {
                        setTuningItems(prev => prev.map(p => p.id === item.id ? { ...p, actionApplied: true } : p));
                        alert('【一键优化完成】更改已作为 Git 分支合并至当前开发流，并在下一次微调编译中打包生效！');
                      }}
                      className="px-3 py-1 bg-slate-900 hover:bg-black text-white font-bold rounded shadow-3xs cursor-pointer"
                    >
                      一键应用优化
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
