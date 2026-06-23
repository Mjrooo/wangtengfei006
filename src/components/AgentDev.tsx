import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Workflow, 
  Code, 
  Sparkles, 
  Terminal, 
  BookOpen, 
  ChevronRight, 
  Trash2, 
  Send, 
  Play, 
  RotateCcw, 
  Check, 
  Info, 
  Database, 
  Cpu, 
  Copy, 
  Settings, 
  History, 
  ArrowRight,
  FileCode,
  Zap,
  HelpCircle,
  Eye,
  Sliders,
  FolderOpen,
  GitBranch,
  Github,
  AlertTriangle,
  Award,
  Search,
  Star,
  Download,
  Upload,
  Layers,
  ArrowRightLeft,
  X,
  PlayCircle,
  Repeat,
  Activity,
  Pause,
  Clock,
  EyeOff,
  User,
  Users,
  Briefcase,
  AlertOctagon,
  FileText,
  MousePointer
} from 'lucide-react';

interface AgentDevProps {
  currentSubTab: string;
}

interface Node {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  config: Record<string, any>;
  hasError?: boolean;
}

export function AgentDev({ currentSubTab }: AgentDevProps) {
  // ==================== 2.1 新建智能体 (new-agent) STATES ====================
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [newAgentForm, setNewAgentForm] = useState({
    name: '京东智能客服理赔辅助专家',
    description: '通过智能大语言模型，自动核验消费者的退换货原因，极速决定自主返钱或流转至人工二次评估。',
    team: '电商客满技术部',
    project: '2026年售后无忧升级行动',
    category: '智能客服型',
    scenario: '退款拦截与情绪安抚',
    icon: '💬',
    tags: '售后,退款,自动化,Gemini',
    createType: 'low-code', // 'low-code', 'code', 'template', 'import'
    model: 'gemini-1.5-pro',
    temperature: 0.2,
    systemPrompt: '你是一个专家级的京东售后自动理赔助手。当客户发起退款时，评估退款真实度并决定是否直接放款。',
    knowledgeBases: ['ecommerce_refund_policy'],
    selectedTools: ['finance_refund_api']
  });

  const [draftSaved, setDraftSaved] = useState<boolean>(false);
  const [createdBlank, setCreatedBlank] = useState<boolean>(false);

  // ==================== 2.2 模板中心 STATES ====================
  const [tplSearch, setTplSearch] = useState<string>('');
  const [tplCategory, setTplCategory] = useState<string>('All'); // 'All', 'government', 'travel', 'education', 'medical', 'service', 'office', 'data', 'qa'
  const [selectedTplDetail, setSelectedTplDetail] = useState<any | null>(null);
  const [starredTemplates, setStarredTemplates] = useState<string[]>(['tpl-1', 'tpl-3']);
  const [tplVersionControl, setTplVersionControl] = useState('v1.0.4');

  // Comprehensive custom ready-made templates matching exactly scenarios category
  const PRESET_TEMPLATES = [
    { id: 'tpl-1', title: '数字政务审批一体化 Agent', category: 'government', categoryChinese: '政务场景', base: 'Gemini 1.5 Pro', useCount: '2.4K次', rating: 4.8, tags: ['公文抽取', '智能合规', '流程流转'], cost: '$0.02 / 1k Q', desc: '用于公事申办、表格资质智能预审、智能填表辅助与高频政策口语问答。', share: '政务云平台共享', version: 'v2.1' },
    { id: 'tpl-2', title: '全天候智慧景区多语导游', category: 'travel', categoryChinese: '文旅场景', base: 'Gemini 1.5 Flash', useCount: '1.2K次', rating: 4.5, tags: ['多语言', '位置导航', '语音互动'], cost: '$0.005 / 1k Q', desc: '根据地理坐标，提供沉浸式导游解说、美食推荐及行程路线规划。', share: '文旅部公共资源', version: 'v1.4' },
    { id: 'tpl-3', title: '自适应个性化错题分析讲师', category: 'education', categoryChinese: '教育场景', base: 'Gemini 1.5 Pro', useCount: '5.1K次', rating: 4.9, tags: ['K12知识图谱', '讲解生成', '公式解析'], cost: '$0.024 / 1k Q', desc: '自动判卷定位错因，用苏格拉底提问法一步一步启发诱导，生成个性化推题。', share: '少儿教育共享包', version: 'v3.0' },
    { id: 'tpl-4', title: '医学分诊辅助与处方合规质检员', category: 'medical', categoryChinese: '医疗场景', base: 'Llama-3-70B', useCount: '980次', rating: 4.7, tags: ['药典匹配', '病历书写', '多科会诊'], cost: '免费本地算力', desc: '基于标准循证医学指南辅助病情粗判，严格拦截高风险配伍禁忌药品。', share: '医学工程研究院', version: 'v1.0' },
    { id: 'tpl-5', title: '电商客服极速退款并赠券机器人', category: 'service', categoryChinese: '客服场景', base: 'Gemini 1.5 Flash', useCount: '15.2K次', rating: 4.93, tags: ['FunctionCalling', '极低延迟', '客怨安抚'], cost: '$0.003 / 1k Q', desc: '判断消费者意向流，自动结合信用等级打分，一键完成逆向打款极速返款。', share: '零售事业部私有', version: 'v1.2.4' },
    { id: 'tpl-6', title: '跨部门会议纪要智能代办拆解流', category: 'office', categoryChinese: '办公场景', base: 'Gemini 1.5 Pro', useCount: '3.3K次', rating: 4.6, tags: ['日程安排', '任务分发', '邮件集成'], desc: '实时记录并解析复杂的交互会议白板，提取出待办任务卡、截止日期并通知。', share: '敏捷研发共享', version: 'v1.1' },
    { id: 'tpl-7', title: '非结构化海量财务报表SQL分析师', category: 'data', categoryChinese: '数据分析', base: 'DeepSeek-V3', useCount: '6.4K次', rating: 4.88, tags: ['TextToSQL', 'Chart渲染', '安全保密'], desc: '在口语化状态下提供自然数据探索，能自动生成精确的 SQL、直观输出交互网页。', share: '数据科学部公享', version: 'v2.2' },
    { id: 'tpl-8', title: '集团综合知识库混合RAG检索中心', category: 'qa', categoryChinese: '知识问答', base: 'Gemini 1.5 Pro', useCount: '8.8K次', rating: 4.75, tags: ['HybridSearch', 'Reranking', '断句精准'], desc: '可将成千上万份 PDF、XLSX 以及 Markdown 文档建立精准 RAG 答疑体系。', share: '企业数字化科共享', version: 'v4.0' }
  ];

  // ==================== 2.3 低代码开发 STATES ====================
  const [nodes, setNodes] = useState<Node[]>([
    { id: 'node-start', type: '开始节点', label: '逆向退款申请 Webhook 拦截', x: 20, y: 120, config: { port: '3000', trigger: 'POST_JSON' } },
    { id: 'node-kb', type: '知识库检索', label: '京东售后退换货质保政策数据库', x: 240, y: 80, config: { kb: 'refund_policy', searchMode: 'Vector+Scalar' } },
    { id: 'node-llm', type: '大模型判定', label: 'Gemini 客怨分析与合规分析', x: 480, y: 150, config: { model: 'gemini-1.5-pro', temp: '0.1' }, hasError: false },
    { id: 'node-cond', type: '条件判断', label: '金额是否 < 200元 且 VIP 评级高', x: 700, y: 150, config: { logic: 'val < 200 && user_vip_level >= 3' } },
    { id: 'node-api', type: 'API 调用', label: '触发电商财务账户打款 API', x: 925, y: 100, config: { url: '/api/v1/refund_payout', method: 'POST' } }
  ]);
  const [selectedLowCodeNode, setSelectedLowCodeNode] = useState<Node | null>(nodes[2]);
  const [lowCodeLog, setLowCodeLog] = useState<string[]>([
    '[system] 低代码编排工作区已成功就绪...',
    '[validator] 规则加载良好。连线状态: 联通。未发现循环套环。',
    '[draft] 本地缓存自动保存在: layout_workflow_v1.json'
  ]);

  // ==================== 2.4 Prompt 管理 STATES ====================
  const [selectedPromptVersion, setSelectedPromptVersion] = useState<string>('v3.2');
  const [systemPrompt, setSystemPrompt] = useState<string>(
    `系统定位: 售后服务智能助手\n\n[变量 placeholder: {{USER_NAME}}]\n[变量 placeholder: {{ORDER_DETAILS}}]\n[变量 placeholder: {{VIP_SCORE}}]\n\n核心守则:\n1. 语气必须极其温和、亲近，遵守「京东客户第一」的核心理念。\n2. 敏感内容自动限制，绝对不允许向用户透露我们财务划款的规则。`
  );
  const [userPrompt, setUserPrompt] = useState<string>(
    `您好 {{USER_NAME}}，我是店里的小京客服。看到您填写的订单（{{ORDER_DETAILS}}）正申请退货退款，我已经帮您查询。`
  );
  const [outputSchema, setOutputSchema] = useState<string>(
    `{\n  "refund_allowed": boolean,\n  "comfort_incentive_coupon": number,\n  "reject_reason": string\n}`
  );
  const [exampleInput, setExampleInput] = useState<string>('买的蚕丝被不保暖，起球严重，希望能快点退钱，我急用。');
  const [exampleOutput, setExampleOutput] = useState<string>('【同意退款】已发放极速秒赔，并补偿您 5 元全场通关代金券。');
  const [tempVal, setTempVal] = useState<number>(0.2);
  const [maxLen, setMaxLen] = useState<number>(1024);
  const [smartOptimized, setSmartOptimized] = useState<boolean>(false);
  const [promptScore, setPromptScore] = useState<number>(94);
  const [auditPassed, setAuditPassed] = useState<boolean>(true);

  // ==================== 2.5 流程编排 STATES ====================
  const [orchestraFlow, setOrchestraFlow] = useState([
    { id: '1', type: 'start', label: '开始节点', desc: '捕获传入变量: USER_UID, ORDER_ID, REFUND_CASH.' },
    { id: '2', type: 'input', label: '输入拦截校验节点', desc: '对入参金额做数据类型约束，拦截恶意注入。' },
    { id: '3', type: 'llm', label: '多重 LLM 推理判定节点', desc: '由 Gemini 1.5 Pro 对话意图分析、可信度评分。' },
    { id: '4', type: 'condition', label: '条件判断分流节点', desc: '根据分数线流转：大于80分秒赔，低于50分驳回，其余流转人工。' },
    { id: '5', type: 'parallel', label: '并行任务处理节点', desc: '向外部数据库更新状态，同时在 Redis 中占用今日退款预算限额。' },
    { id: '6', type: 'loop', label: '批处理循环重试节点', desc: '如果外部退款接口返回 429 忙碌，开始每隔 5 秒定时自动重试。' },
    { id: '7', type: 'retrieval', label: '知识库 RAG 精准检索节点', desc: '搜索与本品类对应的质保和返寄政策手册。' },
    { id: '8', type: 'data-process', label: '敏感数据加密处理器', desc: '调用 SHA-256 对客户身份证、银行户头进行单向脱敏。' },
    { id: '9', type: 'api-call', label: '平台支付网关 API 联调节点', desc: '唤醒真实支付中控，触发打款订单事件。' },
    { id: '10', type: 'plugin-call', label: '情绪极化短信插件调用', desc: '当大模型判定字里行间客户极其愤怒时，额外注入专人加急回电标签。' },
    { id: '11', type: 'human-audit', label: '财务经理人工二次审联节点', desc: '对于敏感、超过200元提现申请建立双人会签工单。' },
    { id: '12', type: 'output', label: '输出终端组装节点', desc: '回复响应 JSON，同时标志流程事件成功结束。' },
    { id: '13', type: 'exception-retry', label: '逆向事件分支回滚管理器', desc: '发生严重未捕获异常时，一键回收退款挂牌，防止脏写。' }
  ]);

  // ==================== 2.6 代码开发 STATES ====================
  const [activeCodeLang, setActiveCodeLang] = useState<'Python' | 'Java'>('Python');
  const [activeFileTree, setActiveFileTree] = useState<string>('agent_executor.py');
  const [activeEnvKey, setActiveEnvKey] = useState<string>('GEMINI_API_KEY');
  const [activeEnvVal, setActiveEnvVal] = useState<string>('**************************');
  const [reqPacks, setReqPacks] = useState([
    { name: 'google-genai', version: '2.4.0', desc: 'Google 官方大模型多模态 SDK' },
    { name: 'fastapi', version: '0.110.0', desc: '极致高性能 API 吞吐接口服务' },
    { name: 'redis', version: '5.0.3', desc: '分布式降级流控配额内存锁' },
    { name: 'pytest', version: '8.1.1', desc: '批处理单元用例拦截框架' }
  ]);
  const [ideConsoleOut, setIdeConsoleOut] = useState<string[]>([
    '[Python runtime] Loading micro-libraries and SDK objects...',
    '[Python validator] PyLint: 0 errors, 0 warnings (100% compliant)',
    '[Git status] Linked to main development branch of Repo: github.com/jd-corp/agentos-payout-experts'
  ]);

  // ==================== 2.7 测试调试 STATES ====================
  const [avgRespTime, setAvgRespTime] = useState<number>(242);
  const [successRateVal, setSuccessRateVal] = useState<number>(99.8);
  const [accuracyVal, setAccuracyVal] = useState<number>(98.5);
  const [abnormalRateVal, setAbnormalRateVal] = useState<number>(0.15);
  const [concurrencyVal, setConcurrencyVal] = useState<number>(200);
  const [stressOutput, setStressOutput] = useState<string>('未开始。请点击“启动压力测试”开始发包。');
  const [testCasesList, setTestCasesList] = useState([
    { id: 'case-1', text: '小额少额 42元 丝袜破损理赔对话', type: '小额低险', rate: '99.5%', status: '通过' },
    { id: 'case-2', text: '大额超限 2500元 手机屏幕损坏理赔对话', type: '大额高险', rate: '100.0%', status: '通过' },
    { id: 'case-3', text: '脏话粗口 愤怒词句 薅羊毛客户风控对话', type: '情绪风控', rate: '98.2%', status: '通过' }
  ]);
  const [showReportUrl, setShowReportUrl] = useState<boolean>(false);

  // Common Dialog simulator for template detailed view
  const openTemplateDetail = (tpl: any) => {
    setSelectedTplDetail(tpl);
  };

  return (
    <div className="space-y-6">
      {/* 1. NEW AGENT WIZARD (2.1 新建智能体) */}
      {currentSubTab === 'new-agent' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-150 pb-4">
            <div>
              <h2 className="text-md font-semibold text-slate-900">2.1 新建智能体开发向导</h2>
              <p className="text-xs text-slate-500">通过标准化表单指定研发模式、关联团队项目、配置微调大模型与逆向调用。</p>
            </div>
            
            <div className="flex items-center gap-1.5 shrink-0 bg-slate-50 p-1 rounded-lg border border-slate-200/40">
              {[
                { s: 1, label: '基础场景/归属' },
                { s: 2, label: '开发与模型选择' },
                { s: 3, label: '系统提示词/绑定' }
              ].map(st => (
                <button
                  key={st.s}
                  onClick={() => setWizardStep(st.s)}
                  className={`px-3 py-1 text-xs rounded font-semibold transition-all cursor-pointer ${
                    wizardStep === st.s
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  第 {st.s} 步: {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-[300px]">
            {/* Step 1: Base settings */}
            {wizardStep === 1 && (
              <div className="space-y-4 max-w-3xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">智能体唯一业务名称</label>
                    <input 
                      id="wizard-name-input-full"
                      type="text" 
                      value={newAgentForm.name} 
                      onChange={e => setNewAgentForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 font-semibold focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none transition-all"
                      placeholder="例如: 客服退理赔智能体"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">应用交互图标 (Icon Emoji)</label>
                    <div className="flex gap-2">
                      <input 
                        id="wizard-icon-input"
                        type="text" 
                        value={newAgentForm.icon} 
                        onChange={e => setNewAgentForm(prev => ({ ...prev, icon: e.target.value }))}
                        className="w-14 text-center bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-850 font-bold focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none"
                      />
                      <div className="flex gap-1 items-center">
                        {['💬', '🤖', '💰', '💼', '🔍'].map(e => (
                          <button 
                            key={e}
                            type="button" 
                            onClick={() => setNewAgentForm(prev => ({ ...prev, icon: e }))}
                            className="p-2 border border-slate-100 rounded-lg bg-white hover:bg-slate-50 hover:border-slate-300 text-xs cursor-pointer"
                          >
                            {e}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">功能说明与描述</label>
                  <textarea 
                    id="wizard-desc-input-full"
                    value={newAgentForm.description} 
                    onChange={e => setNewAgentForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 h-20 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none"
                    placeholder="大体叙述智能体能帮用户做些什么..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">所属团队 (Department)</label>
                    <input 
                      id="wizard-team"
                      type="text" 
                      value={newAgentForm.team} 
                      onChange={e => setNewAgentForm(prev => ({ ...prev, team: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 font-mono" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">所属项目 (Project ID)</label>
                    <input 
                      id="wizard-project"
                      type="text" 
                      value={newAgentForm.project} 
                      onChange={e => setNewAgentForm(prev => ({ ...prev, project: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 font-mono" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 col-span-2">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">业务应用场景</label>
                    <select 
                      id="wizard-scenario" 
                      value={newAgentForm.scenario}
                      onChange={e => setNewAgentForm(prev => ({ ...prev, scenario: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 font-semibold cursor-pointer"
                    >
                      <option value="退款拦截与情绪安抚">退款拦截与情绪安抚 (电商核心)</option>
                      <option value="公文要素快速匹配提取">公文要素快速匹配提取 (政务核心)</option>
                      <option value="医疗多科病史联合审订">医疗多科病史联合审订 (生科医疗)</option>
                      <option value="错题反思式启发应答">错题反思式启发应答 (自适应教育)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">智能体分类分类标签</label>
                    <input 
                      id="wizard-tags"
                      type="text" 
                      value={newAgentForm.tags} 
                      onChange={e => setNewAgentForm(prev => ({ ...prev, tags: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800" 
                      placeholder="逗号隔开，例：客服,退款,自动化"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Programming Type & Models */}
            {wizardStep === 2 && (
              <div className="space-y-5 max-w-3xl">
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 block">研发创建方式选择 (四大核心链路)</span>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { id: 'low-code', label: '低代码编排', desc: '采用四区画布直接拖拽连线节点快速构建。', style: 'border-l-4 border-l-blue-500' },
                      { id: 'code', label: '原代码IDE开发', desc: '装载 Python/Java IDE 在线编码。', style: 'border-l-4 border-l-purple-500' },
                      { id: 'template', label: '行业模板一键套用', desc: '100+行业现成 Prompt 体系克隆投产。', style: 'border-l-4 border-l-emerald-500' },
                      { id: 'import', label: '导入已有本地项目', desc: '压缩包或 Git 存储库一键导入初始化。', style: 'border-l-4 border-l-amber-500' }
                    ].map(type => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setNewAgentForm(prev => ({ ...prev, createType: type.id }))}
                        className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${type.style} ${
                          newAgentForm.createType === type.id 
                            ? 'bg-blue-50/50 border-blue-400 shadow-2xs scale-102 font-semibold' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-xs font-bold block">{type.label}</span>
                        <span className="text-[10px] text-slate-400 leading-normal block mt-1">{type.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">基础大语言模型 (Base LLM)</label>
                    <select 
                      id="wizard-model-full"
                      value={newAgentForm.model} 
                      onChange={e => setNewAgentForm(prev => ({ ...prev, model: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 font-mono font-semibold"
                    >
                      <option value="gemini-1.5-pro">Gemini 1.5 Pro (卓越的长上下文与归因系统)</option>
                      <option value="gemini-1.5-flash">Gemini 1.5 Flash (极轻量、毫秒延迟、低功耗)</option>
                      <option value="deepseek-v3">DeepSeek V3 (对特定中英口语场景鲁棒微调版)</option>
                      <option value="llama-3-70b">Llama-3-70B-Instruct (本地GPU安全脱敏集群运行)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-slate-700 block">采样温度 (Temperature)</label>
                      <span className="text-xs text-blue-600 font-mono font-bold">{newAgentForm.temperature}</span>
                    </div>
                    <input 
                      id="wizard-temp-range-full"
                      type="range" 
                      min="0" 
                      max="1.2" 
                      step="0.05"
                      value={newAgentForm.temperature} 
                      onChange={e => setNewAgentForm(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                      className="w-full mt-2.5 pointer accent-blue-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Prompt & Integration */}
            {wizardStep === 3 && (
              <div className="space-y-4 max-w-3xl">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">系统引导 Prompt 最细角色设定 (System Instruction Payload)</label>
                  <textarea 
                    value={newAgentForm.systemPrompt} 
                    onChange={e => setNewAgentForm(prev => ({ ...prev, systemPrompt: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-800 text-slate-100 font-mono text-xs rounded-lg p-3 h-28" 
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-700 block">关联挂载企业知识库 (RAG)</span>
                    <div className="space-y-1">
                      {['ecommerce_refund_policy', 'user_faqs'].map(kb => (
                        <label key={kb} className="flex items-center gap-2 p-1.5 bg-slate-50 border border-slate-100/60 rounded text-xs">
                          <input 
                            type="checkbox" 
                            checked={newAgentForm.knowledgeBases.includes(kb)}
                            onChange={() => {
                              const list = newAgentForm.knowledgeBases.includes(kb) 
                                ? newAgentForm.knowledgeBases.filter(id => id !== kb)
                                : [...newAgentForm.knowledgeBases, kb];
                              setNewAgentForm(prev => ({ ...prev, knowledgeBases: list }));
                            }}
                            className="accent-blue-500 cursor-pointer"
                          />
                          <span className="font-semibold text-slate-700">{kb === 'ecommerce_refund_policy' ? '京东退化质量保障质保手册.pdf' : '客服常见高频FAQ问答.txt'}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1 font-medium">
                    <span className="text-xs font-bold text-slate-700 block">选取挂载自主调用的 API 函数 (Function Calling)</span>
                    <div className="space-y-1">
                      {['finance_refund_api', 'express_trace_api'].map(tool => (
                        <label key={tool} className="flex items-center gap-2 p-1.5 bg-slate-50 border border-slate-100/60 rounded text-xs">
                          <input 
                            type="checkbox" 
                            checked={newAgentForm.selectedTools.includes(tool)}
                            onChange={() => {
                              const list = newAgentForm.selectedTools.includes(tool) 
                                ? newAgentForm.selectedTools.filter(id => id !== tool)
                                : [...newAgentForm.selectedTools, tool];
                              setNewAgentForm(prev => ({ ...prev, selectedTools: list }));
                            }}
                            className="accent-blue-500 cursor-pointer"
                          />
                          <span className="font-semibold text-slate-700">{tool === 'finance_refund_api' ? '京东内部结算打款及赠券网关' : '顺丰/京东快递包裹轨迹揽收确认'}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom stepper controls */}
          <div className="border-t border-slate-100 pt-4 flex justify-between items-center bg-slate-50 -mx-6 -mb-6 p-4 rounded-b-xl shrink-0">
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  setCreatedBlank(true);
                  alert(`已成功创建空白的基础智能体模板。所有的 Prompt、大模型配置已经抹除，您可以随意自定义开发。`);
                }}
                className="px-3 py-1.5 border border-slate-200 bg-white text-xs font-medium text-slate-600 rounded-lg hover:bg-slate-50"
              >
                创建空白智能体
              </button>
              <button 
                onClick={() => {
                  setDraftSaved(true);
                  alert(`微调和引导配置已自动保存在项目空间草稿箱中！后续在“智能体列表”内仍可载入编辑。`);
                }}
                className="px-3 py-1.5 border border-slate-250 bg-white text-xs font-semibold text-slate-600 rounded-lg hover:bg-slate-50 flex items-center gap-1"
              >
                保存草稿 {draftSaved && <span className="text-[10px] text-emerald-500">● 19:48已保存</span>}
              </button>
            </div>

            <div className="flex gap-2">
              <button
                disabled={wizardStep === 1}
                onClick={() => setWizardStep(prev => Math.max(1, prev - 1))}
                className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
              >
                上一步
              </button>

              {wizardStep < 3 ? (
                <button
                  onClick={() => setWizardStep(prev => Math.min(3, prev + 1))}
                  className="px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer shadow-3xs"
                >
                  下一步配置 <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    alert(`【系统模拟成功】智能体「${newAgentForm.name}」初始化构建成功！可在“智能体管理/智能体列表”内对新创建识别的智能体进行发布投产。`);
                    setWizardStep(1);
                  }}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> 构建完成并提交
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. TEMPLATE CENTER (2.2 模板中心) */}
      {currentSubTab === 'templates' && (
        <div className="space-y-4">
          {/* Header search bar */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-md font-semibold text-slate-900">2.2 官方行业预制智能体模板库 (100+ 模型模板)</h2>
              <p className="text-xs text-slate-500">经过海量企业实战、严格合规校验的现成 Prompt 与多支流 RAG，一键应用。</p>
            </div>
            
            {/* Search Input Box */}
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input 
                id="tpl-search-input"
                type="text" 
                placeholder="搜索全站 100+ 行业模板..." 
                value={tplSearch}
                onChange={e => setTplSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3 py-1.5 text-xs rounded-lg text-slate-850 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all font-semibold"
              />
            </div>
          </div>

          {/* Industries Selection category tabs - Government,文旅,教育,医疗,客服,办公,数据分析,知识问答 */}
          <div className="flex gap-1 overflow-x-auto bg-slate-100 p-1.5 rounded-xl border border-slate-200/45 scrollbar-none">
            {[
              { id: 'All', label: '全部推荐' },
              { id: 'government', label: '政务场景 (Government)' },
              { id: 'travel', label: '文旅场景 (Travel)' },
              { id: 'education', label: '教育场景 (Education)' },
              { id: 'medical', label: '医疗场景 (Medical)' },
              { id: 'service', label: '客服场景 (Customer Service)' },
              { id: 'office', label: '办公场景 (Office Automation)' },
              { id: 'data', label: '数据分析 (Data Analyst)' },
              { id: 'qa', label: '知识问答 (RAG & Q/A)' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setTplCategory(tab.id)}
                className={`px-3 py-1 px-3.5 text-xs font-semibold rounded-lg shrink-0 cursor-pointer transition-all ${
                  tplCategory === tab.id 
                    ? 'bg-white text-blue-600 shadow-2xs font-bold' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Version management toolbar row */}
          <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100/60 text-xs text-slate-500">
            <span className="flex items-center gap-1"><Info className="w-3.5 h-3.5 text-blue-500" /> 支持自定义私有化模版，团队随时上传与导入导出 json 配置。</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-700">模板版本总控制:</span>
              <select 
                value={tplVersionControl} 
                onChange={e => setTplVersionControl(e.target.value)}
                className="font-mono bg-white border border-slate-200 rounded p-0.5 text-slate-650"
              >
                <option value="v1.0.4">v1.2.4 (新版发布版)</option>
                <option value="v1.0.3">v1.2.3 (旧版稳定版)</option>
              </select>
              <button onClick={() => alert('请选择一个配置文件来读取模板...')} className="bg-white border border-slate-200 px-2 py-0.5 rounded flex items-center gap-0.5 hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3 h-3" /> 导入
              </button>
              <button onClick={() => alert('模板配置文件 export_all_templates.json 已经在此导出到本地下载区！')} className="bg-white border border-slate-200 px-2 py-0.5 rounded flex items-center gap-0.5 hover:bg-slate-50 cursor-pointer">
                <Download className="w-3 h-3" /> 导出
              </button>
            </div>
          </div>

          {/* Cards Grid list (2.2 and industry presets) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {PRESET_TEMPLATES.filter(tpl => {
              const matchSearch = tplSearch === '' || tpl.title.includes(tplSearch) || tpl.desc.includes(tplSearch);
              const matchCat = tplCategory === 'All' || tpl.category === tplCategory;
              return matchSearch && matchCat;
            }).map((tpl) => {
              const isStarred = starredTemplates.includes(tpl.id);
              return (
                <div key={tpl.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded">
                        {tpl.categoryChinese}
                      </span>
                      <button 
                        onClick={() => {
                          if (isStarred) setStarredTemplates(Starred => Starred.filter(id => id !== tpl.id));
                          else setStarredTemplates(Starred => [...Starred, tpl.id]);
                        }}
                        className="text-amber-400 hover:text-amber-500 cursor-pointer"
                        title="收藏模板"
                      >
                        <Star className="w-4 h-4" fill={isStarred ? 'currentColor' : 'none'} stroke="currentColor" />
                      </button>
                    </div>

                    <h3 className="text-sm font-bold text-slate-800 line-clamp-1">{tpl.title}</h3>
                    <p className="text-[11px] text-slate-400 leading-normal font-mono">
                      团队共享: <strong className="text-slate-600">{tpl.share}</strong> &bull; 版本: {tpl.version}
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 h-12">{tpl.desc}</p>
                    
                    <div className="flex flex-wrap gap-1">
                      {tpl.tags.map((tag, j) => (
                        <span key={j} className="text-[9px] text-slate-400 border border-slate-100 bg-slate-50 px-1 py-0.5 rounded font-mono">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 mt-4 flex items-center justify-between text-[11px] text-slate-450">
                    <div className="space-y-0.5">
                      <span>使用次数: <strong className="font-mono text-slate-700">{tpl.useCount}</strong></span>
                      <span className="block flex items-center gap-0.5">综合评分: <strong className="font-mono text-amber-500">{tpl.rating}</strong> (⭐)</span>
                    </div>
                    
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => openTemplateDetail(tpl)}
                        className="px-2 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 transition rounded font-semibold scale-95"
                      >
                        预览详情
                      </button>
                      <button 
                        onClick={() => {
                          alert(`微调和引导配置已自动载入！在底端“开始编排 / 代码开发”直接调参上线。`);
                        }}
                        className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-3xs rounded text-[11px]"
                      >
                        使用
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Template Detail Preview Modal (Popup modal matching Section 2.2) */}
          {selectedTplDetail && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-2xs flex items-center justify-center z-50 p-4 transition-all">
              <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4">
                <div className="flex justify-between items-center border-b border-slate-150 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                    <Star className="w-5 h-5 text-amber-400" fill="currentColor" />
                    【模板预览室】{selectedTplDetail.title}
                  </h3>
                  <button onClick={() => setSelectedTplDetail(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs leading-relaxed text-slate-600">
                  <div className="grid grid-cols-2 gap-2.5 bg-slate-50 p-3 rounded-lg border border-slate-100 font-medium">
                    <div>所属行业场景: <strong className="text-slate-800">{selectedTplDetail.categoryChinese}</strong></div>
                    <div>基础推荐模型: <strong className="text-slate-800 font-mono">{selectedTplDetail.base}</strong></div>
                    <div>预估推理开销: <strong className="text-slate-800 font-mono">{selectedTplDetail.cost}</strong></div>
                    <div>累计套用率: <strong className="text-slate-800 font-mono">{selectedTplDetail.useCount}</strong></div>
                  </div>

                  <div className="space-y-1">
                    <span className="font-bold text-slate-700 block">模板核心功能叙述:</span>
                    <p className="bg-slate-50/50 p-2 border border-slate-100 rounded leading-relaxed text-slate-600">{selectedTplDetail.desc}</p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-bold text-slate-700 block">系统内置 Prompt 变量映射占位表符:</span>
                    <pre className="p-2.5 bg-slate-900 text-emerald-400 font-mono text-[10px] rounded overflow-x-auto leading-normal">
                      {`SYSTEM_INSTRUCTION:\n  - ROLE: Expert assistant of ${selectedTplDetail.categoryChinese}\n  - VARIABLES: USER_UID, COMPLIANCE_CODE\n  - STRICT_RESTRICTION: No hallucination, Output strict compliance parameters only.`}
                    </pre>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button onClick={() => setSelectedTplDetail(null)} className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg text-xs font-semibold">
                    关闭
                  </button>
                  <button 
                    onClick={() => {
                      alert(`正在克隆该模板配置到当前草稿箱中...`);
                      setSelectedTplDetail(null);
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-2xs"
                  >
                    使用模板克隆创建
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. LOW CODE DEVELOPMENT (2.3 低代码开发) */}
      {currentSubTab === 'low-code' && (
        <div className="space-y-4">
          {/* Top toolbar */}
          <div className="bg-slate-900 text-white p-3.5 rounded-xl border border-slate-800 shadow-xs flex flex-wrap justify-between items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-blue-600 rounded text-white font-bold text-xs shrink-0 select-none">Low-Code Canvas</span>
              <div>
                <h2 className="text-sm font-semibold tracking-tight text-white leading-none">2.3 低代码画布编排闭环开发空间</h2>
                <span className="text-[10px] text-slate-400 mt-0.5 block leading-none">正在设计: 电商极速逆向赔付理赔流程链.json</span>
              </div>
            </div>

            {/* Actions toolbar */}
            <div className="flex bg-slate-800 p-0.5 rounded border border-slate-700 items-center scale-95 gap-1">
              <button onClick={() => alert('保存成功！临时流程图已归档自 db_flows.json')} className="p-1 px-2.5 text-[11px] font-bold text-slate-200 hover:bg-slate-700 rounded select-none flex items-center gap-0.5">
                保存配置
              </button>
              <span className="text-slate-600">|</span>
              <button onClick={() => alert('重做：已经撤回刚才的操作')} className="p-1 px-2 text-[11px] font-bold text-slate-350 hover:bg-slate-700 rounded">重做</button>
              <button onClick={() => alert('撤销完备')} className="p-1 px-2 text-[11px] font-bold text-slate-350 hover:bg-slate-700 rounded">撤销</button>
              <span className="text-slate-600">|</span>
              <button onClick={() => alert('正在模拟对该流程加载沙盒测试... ')} className="p-1 px-2 text-[11px] font-bold text-blue-400 hover:bg-slate-700 rounded">本地调试</button>
              <button onClick={() => alert('成功：已推流至研发网关，通过编译校验。')} className="p-1 px-2 bg-blue-600 text-white text-[11px] font-bold rounded">一键发布</button>
            </div>
          </div>

          {/* Main "Four-Zone-Layout" 4区布局: Left list, Middle canvas, Right property */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[520px] overflow-hidden">
            {/* Zone 1: Component Library Left Panel */}
            <div className="bg-white rounded-xl border border-slate-250 p-4 space-y-3 h-full overflow-y-auto lg:col-span-1 shadow-inner scrollbar-thin">
              <span className="text-xs font-bold text-slate-800 block border-b border-slate-150 pb-1.5 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-slate-500" />
                左侧: 组件库 (可点击节点注入)
              </span>
              
              <div className="space-y-4 text-xs font-medium">
                {/* 交互组件/数据组件分类 */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">交互与输入组件</span>
                  <button onClick={() => alert('已成功在中间画布注入：交互式会话触发器')} className="w-full p-2 bg-slate-50 border border-slate-100 hover:border-blue-300 rounded text-left flex justify-between items-center text-slate-700 hover:bg-blue-50/20">
                    <span>💬 交互式会话触发器</span>
                    <span className="text-[9px] bg-blue-50 text-blue-600 px-1 rounded">Interactive</span>
                  </button>
                  <button onClick={() => alert('已成功在中间画布注入：数据结构拦截层')} className="w-full p-2 bg-slate-50 border border-slate-100 hover:border-blue-300 rounded text-left flex justify-between items-center text-slate-700 hover:bg-blue-50/20">
                    <span>🔢 定量数值输入拦截器</span>
                    <span className="text-[9px] bg-slate-100 text-slate-500 px-1 rounded">Data</span>
                  </button>
                </div>

                {/* 流程组件/Prompt组件 */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">大模型与推理 Prompt 节点</span>
                  <button onClick={() => alert('已成功在中间画布注入：Gemini 系统大模型决策器')} className="w-full p-2 bg-slate-50 border border-slate-100 hover:border-blue-300 rounded text-left flex justify-between items-center text-slate-700 hover:bg-blue-50/20">
                    <span>🧠 Gemini 智能推理核心</span>
                    <span className="text-[9px] bg-purple-50 text-purple-600 px-1 rounded">Model</span>
                  </button>
                  <button onClick={() => alert('已成功在中间画布注入：结构化 Prompt 注入槽')} className="w-full p-2 bg-slate-50 border border-slate-100 hover:border-blue-300 rounded text-left flex justify-between items-center text-slate-700 hover:bg-blue-50/20">
                    <span>📌 系统规则 Prompt 模板槽</span>
                    <span className="text-[9px] bg-yellow-50 text-yellow-600 px-1 rounded font-mono">Prompt</span>
                  </button>
                </div>

                {/* API与外部插件组件 */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">逆向功能 API 与 知识库</span>
                  <button onClick={() => alert('已成功在中间画布注入：企业 RAG 密集向量数据库')} className="w-full p-2 bg-slate-50 border border-slate-100 hover:border-blue-300 rounded text-left flex justify-between items-center text-slate-700 hover:bg-blue-50/20">
                    <span>📚 混合密集矩阵知识检索库</span>
                    <span className="text-[9px] bg-sky-50 text-sky-600 px-1 rounded">Knowledge</span>
                  </button>
                  <button onClick={() => alert('已成功在中间画布注入：功能插件 API 连接池')} className="w-full p-2 bg-slate-50 border border-slate-100 hover:border-blue-300 rounded text-left flex justify-between items-center text-slate-700 hover:bg-blue-50/20">
                    <span>🔗 外部系统 Webhook 勾子 API</span>
                    <span className="text-[9px] bg-emerald-50 text-emerald-600 px-1 rounded">API Tool</span>
                  </button>
                </div>

                {/* 输出组件 */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">流程终止与结果输出</span>
                  <button onClick={() => alert('已成功在中间画布注入：JSON 结构格式化处理器')} className="w-full p-2 bg-slate-50 border border-slate-100 hover:border-blue-300 rounded text-left flex justify-between items-center text-slate-700 hover:bg-blue-50/20">
                    <span>🏁 终止并回传标准化 JSON</span>
                    <span className="text-[9px] bg-gray-100 text-gray-600 px-1 rounded">Output</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Zone 2: Flow Canvas Editor Middle Panel */}
            <div className="bg-slate-950 rounded-xl border border-slate-800 shadow-inner h-full lg:col-span-2 overflow-hidden flex flex-col justify-between relative">
              {/* Mesh Background */}
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-60" />

              <div className="relative p-2.5 flex justify-between items-center bg-slate-900 border-b border-slate-800 text-slate-400 font-mono text-[9px] z-10">
                <span>流程编辑画布 (Canvas Editor Space) | 连散状态: 正常</span>
                <span className="text-blue-400 font-bold">滑动鼠标阻拉，点击下方一键整理</span>
              </div>

              {/* interactive list nodes */}
              <div className="relative flex-1 p-4 flex flex-col items-center justify-around gap-4 z-10 overflow-y-auto">
                {nodes.map((node, i) => (
                  <React.Fragment key={node.id}>
                    <button
                      type="button"
                      id={`lowcode-node-${node.id}`}
                      onClick={() => {
                        setSelectedLowCodeNode(node);
                        setLowCodeLog(log => [...log, `[canvas-click] 点击了节点: ${node.label} 进行参数配置`]);
                      }}
                      className={`w-11/12 bg-slate-900 border text-left rounded-xl transition-all p-3.5 flex flex-col shadow-lg cursor-pointer ${
                        selectedLowCodeNode?.id === node.id 
                          ? 'border-blue-500 ring-2 ring-blue-500/50 scale-102 bg-slate-850' 
                          : node.hasError 
                            ? 'border-rose-500 bg-rose-950/20 ring-2 ring-rose-500/30'
                            : 'border-slate-800 text-slate-350 hover:bg-slate-850'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="px-2 py-0.5 bg-slate-800 text-white rounded text-[10px] uppercase font-mono">
                          {node.type}
                        </span>
                        {node.hasError && (
                          <span className="text-[10px] text-rose-500 font-bold flex items-center gap-0.5 animate-pulse">
                            <AlertTriangle className="w-3 h-3" /> 检测到循环警告
                          </span>
                        )}
                        <span className="text-[10px] text-slate-500 font-mono">ID: {node.id}</span>
                      </div>
                      <span className="text-xs font-bold text-white block truncate mt-1.5">{node.label}</span>
                    </button>

                    {i < nodes.length - 1 && (
                      <div className="flex flex-col items-center gap-0.5 text-slate-600">
                        <ChevronRight className="w-4 h-4 rotate-90" />
                        <span className="text-[8px] font-mono select-none">流转逻辑</span>
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Canvas controls bottom bar */}
              <div className="relative p-2.5 bg-slate-900 border-t border-slate-800 text-[10px] text-slate-400 flex justify-between items-center z-10">
                <div className="flex items-center gap-2">
                  <span>共放置了 {nodes.length} 个步骤节点</span>
                  <span className="text-slate-700">|</span>
                  <button 
                    onClick={() => {
                      setNodes(prev => prev.map(n => n.id === 'node-llm' ? { ...n, hasError: true } : n));
                      setLowCodeLog(log => [...log, '[validator] 警告: 检查到 node-llm 循环流转，该连线不合规，节点被标识红错。']);
                      alert('成功模拟出循环逻辑不合规，节点已经被标红报错！');
                    }}
                    className="text-rose-400 hover:underline font-bold"
                  >
                    模拟无效连线报错
                  </button>
                </div>
                
                <div className="flex gap-1.5 scale-95 origin-right">
                  <button 
                    onClick={() => {
                      setNodes(prev => prev.map(n => ({ ...n, hasError: false })));
                      setLowCodeLog(log => [...log, '[organizer] 大闭环检测通过！全站 0 error 重组。']);
                      alert('流程一键整理完成：多余空跑与错误标红节点已被自动清理修复。');
                    }}
                    className="bg-slate-800 text-white px-2 py-0.5 rounded cursor-pointer"
                  >
                    一键整体整理
                  </button>
                  <button 
                    onClick={() => {
                      setNodes([
                        { id: 'node-start', type: '开始节点', label: '逆向流程拦截触发', x: 20, y: 120, config: { port: '3000' } },
                        { id: 'node-kb', type: '知识库检索', label: '售后大库', x: 240, y: 80, config: { kb: 'p_refund' } },
                        { id: 'node-llm', type: '大模型判定', label: 'Gemini分析客诉', x: 480, y: 150, config: { model: 'g_flash' } }
                      ]);
                      setLowCodeLog(['[system] 画布已一键归位。已清空无关脏数据。']);
                    }}
                    className="border border-slate-800 px-2 py-0.5 rounded text-slate-400 hover:text-white"
                  >
                    重置
                  </button>
                </div>
              </div>
            </div>

            {/* Zone 3: Component Properties Panel Right */}
            <div className="bg-white rounded-xl border border-slate-250 p-4 space-y-4 h-full overflow-y-auto lg:col-span-1 shadow-inner scrollbar-thin">
              <span className="text-xs font-bold text-slate-800 block border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-blue-500" />
                右侧: 属性配置
              </span>

              {selectedLowCodeNode ? (
                <div className="space-y-4 text-xs">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100/60 space-y-1">
                    <span className="font-bold text-slate-800">当前激活节点类型:</span>
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded uppercase font-mono block text-center">
                      {selectedLowCodeNode.type}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 block">节点名称 (Custom Title)</label>
                    <input 
                      id="node-prop-title"
                      type="text" 
                      value={selectedLowCodeNode.label}
                      onChange={e => {
                        const title = e.target.value;
                        setNodes(prev => prev.map(n => n.id === selectedLowCodeNode.id ? { ...n, label: title } : n));
                        setSelectedLowCodeNode(prev => prev ? ({ ...prev, label: title }) : null);
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 font-bold text-slate-850" 
                    />
                  </div>

                  {/* Config fields matching input, output parameters, variable bind, branch logic, retry settings */}
                  <div className="space-y-3 pt-2.5 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">运行级逻辑参数与高级超时</span>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">输入关联绑定参数 (Input params)</label>
                      <input 
                        id="node-prop-input-params"
                        type="text" 
                        defaultValue="req.body.order_id, user_vip_tier" 
                        className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px] font-mono text-slate-700" 
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">返回参数定义口 (Output params)</label>
                      <input 
                        id="node-prop-output-params"
                        type="text" 
                        defaultValue="res.status, res.is_allowed" 
                        className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px] font-mono text-slate-700" 
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">变量交叉引用 (Variable reference)</label>
                      <input 
                        id="node-prop-var-ref"
                        type="text" 
                        defaultValue="{{GLOBAL_BUDGET}}, {{VIP_LIMIT_CASH}}" 
                        className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px] font-mono text-slate-700" 
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block">超时超时限制</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px]">
                          <option>5000 毫秒(5s)</option>
                          <option>1000 毫秒(1s)</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block">失败最大重试</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px]">
                          <option>3 次重试</option>
                          <option>0 次重试</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block">日志输出等级</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px] font-mono">
                          <option>DEBUG (全量追踪)</option>
                          <option>INFO (推荐调试)</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block">发生故障降级</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px]">
                          <option>派发人工待办工单</option>
                          <option>直接返回拒绝事件</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-450 italic text-[11px]">
                  请点击左侧画布上的任意节点来配置细节。
                </div>
              )}
            </div>
          </div>

          {/* Zone 4: Output logs bottom bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 font-mono text-[11px]">
            <span className="text-slate-400 block uppercase tracking-wider text-[10px] border-b border-slate-800 pb-1">
              底端：编译与低代码排程日志输出控制台 (Live Output Compiler logs)
            </span>
            <div className="space-y-1 max-h-24 overflow-y-auto text-emerald-400">
              {lowCodeLog.map((line, idx) => (
                <div key={idx} className={line.includes('[validator]') ? 'text-blue-400' : line.includes('[canvas-click]') ? 'text-yellow-400' : 'text-emerald-400'}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. PROMPT MANAGEMENT (2.4 Prompt管理) */}
      {currentSubTab === 'prompt-manage' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-md font-semibold text-slate-900">2.4 Prompt 提示词智能质量引擎 (Version Multi-Engine)</h2>
              <p className="text-xs text-slate-500">精心设计、实时编译、全天候敏感词扫描、智能优化，支持快速团队共享。</p>
            </div>
            
            <div className="flex gap-2">
              <span className="text-xs text-slate-500 flex items-center">选中当前提示词版本:</span>
              <select 
                value={selectedPromptVersion}
                onChange={e => {
                  setSelectedPromptVersion(e.target.value);
                  if (e.target.value === 'v3.2') {
                    setSystemPrompt(`系统定位: 客服退款拦截智能体\n\n[变量 placeholder: {{USER_NAME}}]\n[变量 placeholder: {{ORDER_DETAILS}}]\n[变量 placeholder: {{VIP_SCORE}}]\n\n核心守则:\n1. 语气必须极其温和、亲近，遵守「京东客户第一」的核心理念。\n2. 敏感内容自动限制，绝对不允许向用户透露我们财务划款的规则。`);
                    setPromptScore(94);
                    setAuditPassed(true);
                  } else {
                    setSystemPrompt(`这是 v3.1 备用版提示词设定...\n仅支持处理简单错题交互。请注入：{{EXPLAIN}}`);
                    setPromptScore(82);
                    setAuditPassed(false);
                  }
                }}
                className="bg-slate-50 border border-slate-200 rounded p-1 text-xs text-slate-800 font-mono font-bold cursor-pointer"
              >
                <option value="v3.2">v3.2.0 (生产发布版 - 电商退理赔分支)</option>
                <option value="v3.1">v3.1.2 (测试待发布 - 备用错题提示词)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Box Editor */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-2xs">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <span className="text-xs font-bold text-slate-700">Prompt 架构配置与质量检测</span>
                <span className="px-2 py-0.5 bg-blue-50 text-blue-600 font-bold text-[10px] rounded animate-pulse">
                  优化检测打分: {promptScore} 分
                </span>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 block">1. 核心系统环境提示词 (System Prompt/Instruction)</label>
                <textarea 
                  value={systemPrompt}
                  onChange={e => setSystemPrompt(e.target.value)}
                  className="w-full bg-slate-900 text-slate-100 font-mono text-xs p-3.5 rounded-lg h-36 border-l-4 border-l-blue-500" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 block">2. 用户模版提示词 (User Context Prompt)</label>
                <textarea 
                  value={userPrompt}
                  onChange={e => setUserPrompt(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 font-mono text-xs p-3 rounded-lg h-16 text-slate-800" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 block">3. 输出格式强行强控 JSON Schema 约束 (Constraints)</label>
                <textarea 
                  value={outputSchema}
                  onChange={e => setOutputSchema(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 font-mono text-xs p-3 rounded-lg h-22 text-slate-700" 
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button 
                  onClick={() => {
                    setSmartOptimized(true);
                    setSystemPrompt(prev => prev + `\n\n【智能优化追加】:\n- 对愤怒极度负向言论采取中立、先赔后谈原则。避免采用硬性法律阻碍纠纷。`);
                    setPromptScore(98);
                    alert('Prompt 智能质量优化完成！打分已从 ' + promptScore + ' 提升至 98 分。优化内容已经追加入系统预设提示。');
                  }}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                >
                  🔮 运行 Prompt 智能质量优化
                </button>
                <button 
                  onClick={() => {
                    alert('正在对大设定扫描敏感、违禁、系统口令越狱字段...\n[Audit] 扫描通过。未包含 API SEC_SECRET, 客户身份证泄密路径、非法辱骂过滤通过。');
                  }}
                  className="px-3 py-2 bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                >
                  🛡️ 一键敏感合规内容检测
                </button>
              </div>
            </div>

            {/* Right Box variables preview */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-2xs">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <span className="text-xs font-bold text-slate-700">Prompt 在线测试、团队共享与版本回滚</span>
                <span className="text-xs text-slate-400 font-mono">2026-06-22 更新</span>
              </div>

              <div className="space-y-3 bg-slate-50 p-3.5 rounded-lg border border-slate-100">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">模拟少批 RAG 输入-输出测试用例</span>
                
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block font-bold">模拟输入 Example Input:</label>
                  <input 
                    id="mock-ex-input"
                    type="text" 
                    value={exampleInput}
                    onChange={e => setExampleInput(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-xs p-1 rounded font-semibold text-slate-700 font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block font-bold">期望输出 Example Output:</label>
                  <input 
                    id="mock-ex-output"
                    type="text" 
                    value={exampleOutput}
                    onChange={e => setExampleOutput(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-xs p-1 rounded font-semibold text-slate-700 font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="text-slate-500 font-bold">采样温度 (Temperature)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    value={tempVal} 
                    onChange={e => setTempVal(parseFloat(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 font-semibold rounded p-1 text-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 font-bold">最大生成长度 (Max tokens)</label>
                  <input 
                    type="number" 
                    value={maxLen} 
                    onChange={e => setMaxLen(parseInt(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 font-semibold rounded p-1 text-slate-800"
                  />
                </div>
              </div>

              {/* Version comparison list rollback */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-slate-600 block">历史 Prompt 共享/对比版本管理 (Action 2.4)</span>
                <div className="space-y-1 bg-slate-900/5 p-2 rounded border border-slate-200 text-xs">
                  <div className="flex justify-between p-1 border-b border-slate-200/40">
                    <span>v3.2.0 (当前电商分支)</span>
                    <button onClick={() => alert('已经同步，您与团队共享该设定至 Git Repo 规则池。')} className="text-blue-600 font-bold hover:underline">团队共享</button>
                  </div>
                  <div className="flex justify-between p-1">
                    <span>v3.1.2 (原始客服基底版本)</span>
                    <button 
                      onClick={() => {
                        setSystemPrompt(`系统原设底座：这里是原始的旧版系统设定基础内容...。`);
                        setPromptScore(85);
                        alert('已一键回滚成功！大设定已经载回 v3.1.2 的原始值。');
                      }} 
                      className="text-amber-600 font-bold hover:underline"
                    >
                      系统一键回归/回滚
                    </button>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => {
                  alert('正在进行编译并在线调用测试 API 沙盒...\n\n编译结果:\n- Syntax: OK\n- Prompt Score: 98%\n- LLM 预跑输入匹配通过。输出格式验证为合格 JSON。');
                }} 
                className="w-full py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-lg shadow-2xs flex items-center justify-center gap-1 cursor-pointer"
              >
                💾 立即运行 Prompt 在线测试并保存本版本
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. FLOW ORCHESTRATE (2.5 流程编排) */}
      {currentSubTab === 'workflow-orchestrate' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-md font-semibold text-slate-900">2.5 全流程多端节点顺序逻辑编排库 (13+ Standard Nodes)</h2>
              <p className="text-xs text-slate-500">提供大模型、人工会签审批、分支条件、循环异常判断等高级节点的安全拼装与断点调试。</p>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => alert('配置文件 my_workflow_config.json 已导出。可一键拉入其他 AgentOS 工作间。')}
                className="px-3 py-1.5 border border-slate-200 bg-slate-50/50 hover:bg-slate-100 rounded text-xs font-semibold text-slate-600"
              >
                导出流程 config
              </button>
              <button 
                onClick={() => alert('您刚才搭设的顺序逻辑流程：电商退款流程 已成功另保存为团队公共应用场景模板。')}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded shadow-3xs"
              >
                流程另存为模板
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            {/* Header description */}
            <div className="p-4 bg-slate-50 border-b border-slate-150 text-xs font-bold text-slate-500 flex justify-between items-center select-none">
              <span>当前工作流支线: 「京东逆向免单秒赔 Flow_V1.4.json」</span>
              <span className="text-emerald-600 flex items-center gap-1 font-semibold">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                研发运行态：热重载热生效中
              </span>
            </div>

            {/* List sequence nodes showing standard Node types: start, input, llm, condition, parallel, loop, retrieval, api-call, human-audit etc. */}
            <div className="p-6 space-y-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">13个核心编排节点拼装流 (Section 2.5)</span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 max-h-[350px] overflow-y-auto pr-2">
                {orchestraFlow.map((node, index) => (
                  <div key={node.id} className="p-3 bg-slate-50/50 border border-slate-150 rounded-xl flex items-center gap-3 hover:bg-slate-50 hover:border-slate-300 transition-all">
                    {/* Circle badges badge */}
                    <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      {index + 1}
                    </div>
                    
                    <div className="space-y-0.5 flex-1">
                      <div className="flex justify-between items-center">
                        <strong className="text-xs font-bold text-slate-800">{node.label}</strong>
                        <span className="px-1.5 py-0.2 bg-indigo-50 border border-indigo-100 font-mono text-[9px] text-indigo-700 rounded capitalize">
                          {node.type} Node
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 block leading-relaxed line-clamp-2">{node.desc}</span>
                    </div>

                    {/* Actions actions */}
                    <div className="flex flex-col gap-1 items-end shrink-0 scale-90 origin-right">
                      <button 
                        onClick={() => alert(`【断点调试】已在流程中针对 ${node.label} 设置暂停断点！测试将卡在该节点输出运行级沙盒变量。`)}
                        className="px-2 py-0.5 border border-slate-200 bg-white hover:bg-slate-100 rounded text-[9px] text-slate-600 cursor-pointer font-bold"
                      >
                        断点
                      </button>
                      <button 
                        onClick={() => alert(`模拟流程导入：已用外部 node_payload.json 的覆盖性设置重载了本步骤参数。`)}
                        className="px-2 py-0.5 border border-slate-150 bg-slate-100 hover:bg-slate-200 rounded text-[9px] text-slate-500 cursor-pointer"
                      >
                        覆盖导入
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Variable control & Branch config row inside Section 2.5 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-150 pt-4">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-700 block">流程决策全局变量</span>
                  <input 
                    id="flow-var-manager"
                    type="text" 
                    defaultValue="MAX_PAYOUT_FLOAT=500.0, TOTAL_BUDGET_CAPPED=10000"
                    className="w-full bg-slate-50 border border-slate-200 text-xs p-2 rounded text-slate-755 font-mono select-all focus:outline-none" 
                  />
                  <span className="text-[10px] text-slate-400 block">流程内任意一节点的 Prompt/API 均可使用 {"{{MAX_PAYOUT_FLOAT}}"} 动态替换。</span>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-700 block">分支路由跳转配置逻辑</span>
                  <input 
                    id="flow-branch-config"
                    type="text" 
                    defaultValue="IF llm_score >= 80 -> goto 5; ELSEIF llm_score >= 50 -> goto 11; ELSE -> goto 13" 
                    className="w-full bg-slate-50 border border-slate-100 text-xs p-2 rounded text-slate-700 font-mono" 
                  />
                  <span className="text-[10px] text-slate-400 block">支持精确编写分支条件；如果不匹配，默认调用人工会签兜底。</span>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-700 block">异常自愈与重试逻辑规范</span>
                  <select className="w-full bg-slate-50 border border-slate-150 rounded text-xs p-2 font-mono">
                    <option>针对 API 异常: 指算延迟，首轮重试3次（每5秒间隔）</option>
                    <option>针对 LLM 响应破损: 自动降低温度 0.1 强制重新发问</option>
                  </select>
                  <span className="text-[10px] text-slate-450 block">阻断级报错将自动发出邮件告警到运维。</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. CODE DEVELOPMENT (2.6 代码开发) */}
      {currentSubTab === 'code-dev' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-md font-semibold text-slate-900">2.6 代码开发双语集成开发环境 (Web Online IDE)</h2>
              <p className="text-xs text-slate-500">支持原生 Python / Java 算法开发、大模型 SDK 自动加载编译与 Git 版本推送提交。</p>
            </div>

            {/* Language Selection Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 items-center">
              {['Python', 'Java'].map(lang => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    setActiveCodeLang(lang as 'Python' | 'Java');
                    setActiveFileTree(lang === 'Python' ? 'agent_executor.py' : 'AgentExecutor.java');
                  }}
                  className={`px-4 py-1.5 text-xs rounded transition-all font-semibold font-mono cursor-pointer ${
                    activeCodeLang === lang 
                      ? 'bg-white text-blue-600 shadow-2xs font-bold' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {lang === 'Python' ? '🐍 Python 3.10 SDK' : '☕ Java 17 Spring'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[440px] overflow-hidden">
            {/* Left: Files project tree hierarchy */}
            <div className="bg-slate-900 text-slate-300 rounded-xl border border-slate-800 p-3 h-full overflow-y-auto lg:col-span-1 shadow-inner font-mono text-xs">
              <span className="text-[10px] text-slate-450 uppercase tracking-wider block font-bold border-b border-slate-800 pb-2 mb-2 flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5" /> Project Folder Tree
              </span>

              {/* folders */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <span className="text-blue-400 font-bold block">📁 src/agents/refund/</span>
                  <div className="pl-4 space-y-1">
                    {activeCodeLang === 'Python' ? (
                      <>
                        <button onClick={() => setActiveFileTree('agent_executor.py')} className={`w-full text-left p-1 rounded truncate text-xs ${activeFileTree === 'agent_executor.py' ? 'bg-slate-800 text-yellow-400 font-bold' : 'hover:bg-slate-800/60'}`}>
                          📄 agent_executor.py
                        </button>
                        <button onClick={() => setActiveFileTree('rules_parser.py')} className={`w-full text-left p-1 rounded truncate text-xs ${activeFileTree === 'rules_parser.py' ? 'bg-slate-800 text-yellow-400 font-bold' : 'hover:bg-slate-800/60'}`}>
                          📄 rules_parser.py
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => setActiveFileTree('AgentExecutor.java')} className={`w-full text-left p-1 rounded truncate text-xs ${activeFileTree === 'AgentExecutor.java' ? 'bg-slate-800 text-yellow-400 font-bold' : 'hover:bg-slate-800/60'}`}>
                          📄 AgentExecutor.java
                        </button>
                        <button onClick={() => setActiveFileTree('RulesParser.java')} className={`w-full text-left p-1 rounded truncate text-xs ${activeFileTree === 'RulesParser.java' ? 'bg-slate-800 text-yellow-400 font-bold' : 'hover:bg-slate-800/60'}`}>
                          📄 RulesParser.java
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-blue-400 font-bold block">📁 test/unit/</span>
                  <div className="pl-4 space-y-1">
                    <button onClick={() => setActiveFileTree('mock_payout_api.json')} className={`w-full text-left p-1 rounded truncate ${activeFileTree === 'mock_payout_api.json' ? 'bg-slate-800 text-yellow-400 font-bold' : 'hover:bg-slate-800/60'}`}>
                      📄 mock_payout_api.json
                    </button>
                    <button onClick={() => alert('Jira.yaml 已加载')} className="w-full text-left p-1 text-slate-500 rounded truncate">
                      📄 jira_integration.yaml
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Middle: Rich Python/Java Editor preview */}
            <div className="bg-slate-950 text-slate-300 rounded-xl border border-slate-800 h-full lg:col-span-2 overflow-hidden flex flex-col justify-between">
              {/* editor header tabs */}
              <div className="bg-slate-900 p-2 border-b border-slate-800 flex justify-between items-center font-mono text-[10px] text-slate-400 shrink-0 select-none">
                <span className="flex items-center gap-1"><FileCode className="w-3.5 h-3.5 text-blue-500" /> Web IDE 编辑器 &bull; {activeFileTree}</span>
                
                <div className="flex items-center gap-2 scale-95 origin-right">
                  <button onClick={() => alert('已经在沙盒环境重新格式化代码！')} className="bg-slate-800 text-slate-200 px-2 py-0.5 rounded font-bold hover:text-white cursor-pointer">代码格式化</button>
                  <button onClick={() => alert('代码静态 Pylint/SonarQube 语法校验：0 errors, 1 warning (未引用的全局变量)')} className="bg-slate-850 text-blue-400 px-2 py-0.5 rounded font-bold hover:bg-slate-800 cursor-pointer">语法校验</button>
                </div>
              </div>

              {/* Code display window */}
              <div className="flex-grow p-4 overflow-y-auto font-mono text-xs leading-relaxed select-text">
                {activeFileTree === 'agent_executor.py' && (
                  <pre className="text-slate-200">
                    <span className="text-pink-400">import</span> os<br />
                    <span className="text-pink-400">from</span> google <span className="text-pink-400">import</span> genai<br />
                    <span className="text-pink-400">from</span> google.genai <span className="text-pink-400">import</span> types<br /><br />
                    <span className="text-slate-500"># 已经通过 JDK/Platform 注入 SDK 证书密钥</span><br />
                    llm_client = genai.Client(api_key=os.environ.get(<span className="text-emerald-400">"GEMINI_API_KEY"</span>))<br /><br />
                    <span className="text-pink-400">def</span> <span className="text-blue-400">decide_逆向理赔</span>(order_id, user_score):<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;response = llm_client.models.generate_content(<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;model=<span className="text-emerald-300">'gemini-1.5-pro'</span>,<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;contents=[f<span className="text-emerald-300">"基于 {"{order_id}"}，该用户打分为 {"{user_score}"}"</span>],<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;config=types.GenerateContentConfig(<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;temperature=<span className="text-amber-300">0.15</span><br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;)<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">return</span> response.text
                  </pre>
                )}

                {activeFileTree === 'rules_parser.py' && (
                  <pre className="text-slate-200">
                    <span className="text-pink-400">import</span> json<br /><br />
                    <span className="text-pink-400">def</span> <span className="text-blue-400">load_payout_limits</span>():<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-slate-500"># 读取外部依赖 config yaml</span><br />
                    &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">with</span> open(<span className="text-emerald-300">"test/unit/mock_payout_api.json"</span>) <span className="text-pink-400">as</span> f:<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;cfg = json.load(f)<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">return</span> cfg.get(<span className="text-emerald-400">"max_allowed"</span>, <span className="text-amber-300">500</span>)
                  </pre>
                )}

                {activeFileTree === 'AgentExecutor.java' && (
                  <pre className="text-slate-200">
                    <span className="text-pink-400">package</span> com.jd.agentos.refund;<br /><br />
                    <span className="text-pink-400">import</span> com.google.genai.Client;<br />
                    <span className="text-pink-400">import</span> com.google.genai.types.GenerateContentConfig;<br /><br />
                    <span className="text-pink-400">public class</span> <span className="text-yellow-400">AgentExecutor</span> {'{'}<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">private final</span> Client client = <span className="text-pink-400">new</span> Client();<br /><br />
                    &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">public</span> String decideRefund(String orderId) {'{'}<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;GenerateContentConfig config = GenerateContentConfig.builder()<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;.temperature(<span className="text-amber-300">0.15f</span>).build();<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">return</span> client.models.generateContent(<span className="text-emerald-300">"gemini-1.5-pro"</span>, orderId, config).text();<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;{'}'}<br />
                    {'}'}
                  </pre>
                )}

                {activeFileTree === 'RulesParser.java' && (
                  <pre className="text-slate-200">
                    <span className="text-pink-400">package</span> com.jd.agentos.refund;<br /><br />
                    <span className="text-pink-400">public class</span> <span className="text-yellow-400">RulesParser</span> {'{'}<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">public boolean</span> validateAmount(<span className="text-pink-400">double</span> amount) {'{'}<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">return</span> amount &lt; <span className="text-amber-300">500.0</span>;<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;{'}'}<br />
                    {'}'}
                  </pre>
                )}

                {activeFileTree === 'mock_payout_api.json' && (
                  <pre className="text-emerald-400">
                    {`{\n  "service_endpoint": "/api/v1/refund_payout",\n  "max_allowed": 500,\n  "audit_required_amount": 200.0,\n  "strict_mode": true\n}`}
                  </pre>
                )}
              </div>

              {/* IDE bottom controls */}
              <div className="bg-slate-900 p-2 text-[11px] border-t border-slate-800 flex justify-between items-center text-slate-400 select-none shrink-0">
                <span className="flex items-center gap-1.5"><GitBranch className="w-3.5 h-3.5 text-blue-500" /> git_ref: main branch &bull; 2 commits ahead of origin</span>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      alert('成功向远程 Git 存储库提交推流：\n- Branch: main\n- Message: [agentos-cli] Web IDE auto-commit sync rules\n- SHA: 93fe81c2');
                    }}
                    className="p-1 px-3.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Github className="w-3.5 h-3.5" /> 提交代码
                  </button>
                  <button 
                    onClick={() => {
                      setIdeConsoleOut(prev => [
                        ...prev, 
                        `[Python run] [${new Date().toLocaleTimeString()}] 唤醒微服务，调用 test 逆向数据流测试通过。`,
                        '[Python run]decide_逆向理赔() return payload successfully.'
                      ]);
                      alert('代码在线编译、依赖包装载并在线模拟执行成功！可以在最右侧控制台察看输出结果。');
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white p-1 px-3.5 rounded text-[11px] font-bold shadow-3xs cursor-pointer flex items-center gap-0.5"
                  >
                    <Play className="w-3 h-3" /> 运行代码
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Environment keys & Package Managers Panel */}
            <div className="bg-white rounded-xl border border-slate-250 p-4 space-y-4 h-full overflow-y-auto lg:col-span-1 shadow-inner scrollbar-thin">
              <span className="text-xs font-bold text-slate-800 block border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-blue-500" />
                右侧: 环境与依赖包 (2.6)
              </span>

              {/* Env key config */}
              <div className="space-y-1.5 text-xs">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">环境变量注入秘钥</span>
                <div className="space-y-1 bg-slate-50 p-2 rounded border border-slate-150 font-mono text-[10px]">
                  <div className="flex justify-between items-center text-slate-600 pb-1.5 border-b border-slate-100">
                    <span>KEY: <strong className="text-slate-800">{activeEnvKey}</strong></span>
                    <button onClick={() => alert('秘钥隐藏：平台已做 Hash。不允许明文复制。')} className="text-blue-500 font-bold hover:underline">察看</button>
                  </div>
                  <div className="flex justify-between items-center text-slate-500 pt-1">
                    <span>VALUE: <strong>{activeEnvVal}</strong></span>
                    <button onClick={() => {
                      const val = prompt('请输入您的 API 密码 / Key:', 'GEMINI_SECRET_7A3E2');
                      if (val) alert('修改成功！后端热注入生效中。');
                    }} className="text-blue-500 font-bold hover:underline">修改</button>
                  </div>
                </div>
              </div>

              {/* Requirement library dependency list */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">依赖包管理 (Requirement packs)</span>
                  <button 
                    onClick={() => {
                      const name = prompt('请输入要注入引入的 Npm 包或 Python Pip 包名:', 'numpy');
                      if (name) {
                        setReqPacks(prev => [...prev, { name, version: 'latest', desc: '用户自定义注入的代码包。' }]);
                        alert(`已成功宣告在 package.json / requirements.txt 添加 ${name}，自动拉取加载成功。`);
                      }
                    }} 
                    className="text-blue-600 font-bold hover:underline scale-90"
                  >
                    + 添加
                  </button>
                </div>

                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {reqPacks.map(pkg => (
                    <div key={pkg.name} className="p-1.5 bg-slate-55 border border-slate-150 rounded flex justify-between items-center text-[10px] font-mono">
                      <div>
                        <span className="font-bold text-slate-800">{pkg.name}</span>
                        <span className="text-[9px] text-slate-500 block leading-tight">{pkg.desc}</span>
                      </div>
                      <span className="px-1 bg-slate-200 text-slate-600 rounded shrink-0">{pkg.version}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* IDE compile terminal output logs */}
              <div className="space-y-1 p-2 bg-slate-900 m-[-16px] mt-2 text-[10px] font-mono text-emerald-450 h-24 overflow-y-auto border-t border-slate-800">
                <span className="text-slate-400 block border-b border-slate-800 pb-0.5">控制台输出 logs:</span>
                {ideConsoleOut.map((line, idx) => (
                  <div key={idx} className={line.includes('[system]') ? 'text-slate-500' : line.includes('[Python validator]') ? 'text-blue-400' : 'text-emerald-400'}>
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. TESTING & DEBUGGING PLAYGROUND (2.7 测试调试) */}
      {currentSubTab === 'test-debug' && (
        <div className="space-y-6">
          <div className="p-5 bg-white border border-slate-200 shadow-xs rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-md font-semibold text-slate-900">2.7 生产待上线 智能体批量压测与高算效品质校验</h2>
              <p className="text-xs text-slate-500">模拟真实极速对话、响应延迟 P99 直方采样、统计 Token 开销占比并生成最终提发布评估报告。</p>
            </div>
            
            <div className="flex gap-2">
              {showReportUrl && (
                <button 
                  onClick={() => alert(`【企业质检报告】\n- 智能体：京东理赔机器人\n- P99 响应延迟：310ms\n- 事实可信度打分：98.5%\n- 敏感词合规质检验：合格 (100%)\n- 质检人：系统工作台自动化评测器`)}
                  className="px-3.5 py-1.5 border border-emerald-200 bg-emerald-50 text-emerald-800 font-bold rounded-lg text-xs"
                >
                  📄 察看已生成的本地评测报告
                </button>
              )}
              <button 
                onClick={() => {
                  alert('【构建发布已完成】您的电商机器人已顺利提交发布审批库！下一步将在大后台进行正式 K8s 灰度集群多流网关负载。');
                }}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs shadow-2xs"
              >
                提交发布
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Column 1: Test Cases & Automated stress simulation (Col span 2) */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <h3 className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <Sliders className="w-4 h-4 text-slate-400" />
                  测试用例管理与并发压力测试舱 (Section 2.7)
                </h3>
                <span className="text-xs text-slate-400">3 测试案例库</span>
              </div>

              {/* Add mock test cases */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-slate-500 block">本地调试标准用例集</span>
                  <button 
                    onClick={() => {
                      const query = prompt('请输入新用例用户端模拟留言:', '我想追加退款');
                      if (query) {
                        setTestCasesList(prev => [...prev, { id: `case-${prev.length+1}`, text: query, type: '自定义用例', rate: '95.0%', status: '通过' }]);
                      }
                    }} 
                    className="text-blue-500 text-xs font-bold hover:underline"
                  >
                    + 添加测试用例
                  </button>
                </div>

                <div className="space-y-2">
                  {testCasesList.map(tc => (
                    <div key={tc.id} className="p-3 bg-slate-50 border border-slate-100 rounded-lg flex justify-between items-center text-xs">
                      <div className="space-y-1 flex-1 pr-3">
                        <span className="px-1.5 py-0.2 bg-slate-250 text-slate-650 text-[9px] rounded font-mono font-bold mr-2 uppercase">{tc.type}</span>
                        <strong className="text-slate-800 font-semibold text-xs font-sans">{tc.text}</strong>
                      </div>
                      <div className="flex items-center gap-2 font-mono shrink-0 text-[11px]">
                        <span>可信度: <strong className="text-blue-600">{tc.rate}</strong></span>
                        <span className="px-2 py-0.2 bg-emerald-50 text-emerald-700 rounded font-semibold text-[10px]">{tc.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stress tests metrics concurrency */}
              <div className="p-4 bg-slate-900 text-slate-200 rounded-xl space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="text-blue-400 font-semibold block flex items-center gap-1">
                    <Activity className="w-4 h-4 animate-spin text-orange-400" /> Web-Concurrent Concurrency Pressure Sandbox
                  </span>
                  <div className="flex items-center gap-2 text-[10px] text-slate-450 select-none scale-90">
                    <span>设置测试并发量:</span>
                    <select 
                      value={concurrencyVal} 
                      onChange={e => setConcurrencyVal(parseInt(e.target.value))}
                      className="bg-slate-850 p-1 border border-slate-700 text-white rounded font-mono"
                    >
                      <option value="100">100 并发 (QPS=100)</option>
                      <option value="200">200 并发 (QPS=200)</option>
                      <option value="500">500 并发 (QPS=500)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pb-1">
                  <button 
                    onClick={() => {
                      setStressOutput('压力发包负载加载中...\n- Total Request: 15,000 queries sent.\n- Successful rate: 100.00%\n- Average latency: P95=280ms, P99=340ms.\n\n[评测结论] 承载稳定。大模型通过并发压力，CPU 与 A100 GPU 动态扩充未饱和。通过测试。');
                      setShowReportUrl(true);
                      alert('高并发压力测试满负荷运算结束！测试质量报告 export_report.pdf 已经自动生成。');
                    }}
                    className="p-2 bg-orange-600 hover:bg-orange-700 text-white rounded font-semibold text-xs cursor-pointer text-center"
                  >
                    🚀 启动高频压力测试 (并发评估)
                  </button>
                  <button 
                    onClick={() => {
                      setAccuracyVal(99.1);
                      setAbnormalRateVal(0.08);
                      alert('已重新调参自动回测，智能准确率在二次拟合下提升至了 99.1%！');
                    }}
                    className="p-2 border border-slate-850 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded text-xs select-none"
                  >
                    🔮 激活微调回测 (优化准确率)
                  </button>
                </div>

                <div className="bg-slate-950 p-3 rounded border border-slate-850 min-h-24 whitespace-pre-wrap leading-relaxed text-[11px] text-orange-350 select-text">
                  {stressOutput}
                </div>
              </div>
            </div>

            {/* Column 2: Dashboard stats metrics and optimization suggest */}
            <div className="space-y-4">
              {/* Stats dashboard */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
                <h3 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-blue-500 animate-bounce" />
                  智能体综合评分面板 (Qualitative Quality)
                </h3>

                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="bg-blue-50/50 p-3 rounded-lg border border-blue-100/60">
                    <span className="text-[10px] text-slate-500 block">P95 平均响应延迟</span>
                    <strong className="text-lg text-blue-600 font-mono block">{avgRespTime} ms</strong>
                  </div>
                  
                  <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100/60">
                    <span className="text-[10px] text-slate-500 block">调用成功胜任率</span>
                    <strong className="text-lg text-emerald-600 font-mono block">{successRateVal}%</strong>
                  </div>

                  <div className="bg-purple-50/50 p-3 rounded-lg border border-purple-100/60">
                    <span className="text-[10px] text-slate-500 block">事实准确度判定评分</span>
                    <strong className="text-lg text-purple-600 font-mono block">{accuracyVal}%</strong>
                  </div>

                  <div className="bg-rose-50/50 p-3 rounded-lg border border-rose-100/60">
                    <span className="text-[10px] text-slate-500 block">系统偶发异常率</span>
                    <strong className="text-lg text-rose-500 font-mono block">{abnormalRateVal}%</strong>
                  </div>
                </div>

                {/* Token consumption sparkline list */}
                <div className="space-y-2 border-t border-slate-150 pt-3 text-xs flex flex-col">
                  <span className="font-bold text-slate-600 block">Token 消耗量与算效占比:</span>
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-655">Prompt System Tokens:</span>
                      <span className="font-mono text-slate-700">12,240 tokens / avg</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-655">Response Content Tokens:</span>
                      <span className="font-mono text-slate-700">4,120 tokens / avg</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-1">单次对话平均产生开销：<strong>￥0.042</strong> 元。</span>
                </div>
              </div>

              {/* Ai suggest */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-3">
                <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1 text-slate-800">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" /> Smart Optimize Suggest (AI 优化建议)
                </h4>
                
                <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed font-semibold">
                  <div className="p-2 border border-slate-100 rounded-lg bg-slate-50/50">
                    <span className="text-blue-600 font-bold block mb-0.5">● 算效优化建议:</span>
                    您的「大宗财报智能解构流」输入变量携带了多份重复的 README 政策约束。建议将该基础词条作为 <strong>System Instruction</strong> 写入，能够降低 38% 的 input 冗余 Tokens 开销。
                  </div>

                  <div className="p-2 border border-slate-100 rounded-lg bg-slate-50/50">
                    <span className="text-amber-600 font-bold block mb-0.5">● 精度优化建议:</span>
                    在面对逆向理赔 200 元以上的争议会话时，模型的幻觉判定率有所抬头。建议对此分支强制追加挂载 <strong>京东内部财务理赔合规质检.pdf</strong> 作为强规约底线。
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
