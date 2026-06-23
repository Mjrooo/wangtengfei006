import React, { useState, useMemo } from 'react';
import { 
  Database, 
  Plus, 
  Settings, 
  Activity, 
  TrendingDown, 
  Sparkles, 
  Sliders, 
  CheckCircle, 
  SlidersHorizontal,
  FolderOpen,
  Cpu,
  BarChart2,
  HardDrive,
  Upload,
  Play,
  Pause,
  Square,
  Power,
  Check,
  AlertTriangle,
  ShieldCheck,
  HelpCircle,
  ArrowRight,
  Terminal,
  RefreshCw,
  Layers,
  Copy,
  Download,
  ListFilter,
  Flame,
  Zap,
  Trash2,
  Search
} from 'lucide-react';
import { Model } from '../types';

interface ModelManageProps {
  currentSubTab: string;
}

interface DetailedModel extends Model {
  source: 'PlatformBuiltIn' | 'EnterprisePrivate' | 'ThirdPartyAPI' | 'Archived' | 'Deployed';
  version: string;
  parameters: string;
  fileFormat: 'Safetensors' | 'GGUF' | 'PyTorch' | 'ONNX';
  size: string;
  computeReq: string;
  accuracy: number;
  createdAt: string;
  updatedAt: string;
}

const INITIAL_MODELS_DETAILED: DetailedModel[] = [
  { id: 'm-01', name: 'Gemini 1.5 Pro', provider: 'Google', type: 'LLM', status: 'Deployed', latency: 140, tokensPerSec: 82, costPerMillion: 1.25, source: 'ThirdPartyAPI', version: 'v1.5.0', parameters: '1M ctx', fileFormat: 'Safetensors', size: 'SaaS API', computeReq: '0 GPU', accuracy: 98.2, createdAt: '2026-01-10', updatedAt: '2026-06-22' },
  { id: 'm-02', name: 'Gemini 1.5 Flash', provider: 'Google', type: 'LLM', status: 'Deployed', latency: 45, tokensPerSec: 154, costPerMillion: 0.15, source: 'ThirdPartyAPI', version: 'v1.5.0', parameters: '1M ctx', fileFormat: 'Safetensors', size: 'SaaS API', computeReq: '0 GPU', accuracy: 95.8, createdAt: '2026-01-12', updatedAt: '2026-06-21' },
  { id: 'm-03', name: 'Meta-Llama-3-70B-Instruct', provider: 'Meta (自建)', type: 'LLM', status: 'Deployed', latency: 260, tokensPerSec: 42, costPerMillion: 0.80, source: 'EnterprisePrivate', version: 'v3.1.0', parameters: '70B', fileFormat: 'Safetensors', size: '140 GB', computeReq: '4 x A100(80G)', accuracy: 94.1, createdAt: '2026-03-12', updatedAt: '2026-06-22' },
  { id: 'm-04', name: 'Qwen-2.5-14B-Instruct', provider: '阿里开源 (企业版)', type: 'LLM', status: 'Deployed', latency: 98, tokensPerSec: 92, costPerMillion: 0.14, source: 'EnterprisePrivate', version: 'v2.5.2', parameters: '14B', fileFormat: 'Safetensors', size: '28 GB', computeReq: '1 x A100(40G)', accuracy: 91.8, createdAt: '2026-04-10', updatedAt: '2026-06-20' },
  { id: 'm-05', name: 'DeepSeek-V3 Coder-API', provider: 'DeepSeek', type: 'LLM', status: 'Deployed', latency: 310, tokensPerSec: 51, costPerMillion: 0.20, source: 'ThirdPartyAPI', version: 'v3.0.0', parameters: '671B MoE', fileFormat: 'Safetensors', size: 'SaaS API', computeReq: '0 GPU', accuracy: 97.4, createdAt: '2025-12-20', updatedAt: '2026-06-18' },
  { id: 'm-06', name: 'bge-large-zh-v1.5', provider: 'BAAI', type: 'Embedding', status: 'Deployed', latency: 12, tokensPerSec: 910, costPerMillion: 0.02, source: 'PlatformBuiltIn', version: 'v1.5.0', parameters: '326M', fileFormat: 'PyTorch', size: '1.2 GB', computeReq: '1 x T4', accuracy: 99.1, createdAt: '2025-05-18', updatedAt: '2026-05-20' },
  { id: 'm-07', name: 'Llama-2-13b-Legacy-Archive', provider: 'Meta', type: 'LLM', status: 'Offline', latency: 0, tokensPerSec: 0, costPerMillion: 0, source: 'Archived', version: 'v2.0.0', parameters: '13B', fileFormat: 'PyTorch', size: '26 GB', computeReq: 'Deprecated', accuracy: 84.5, createdAt: '2024-04-20', updatedAt: '2025-09-12' }
];

export function ModelManage({ currentSubTab }: ModelManageProps) {
  const [models, setModels] = useState<DetailedModel[]>(INITIAL_MODELS_DETAILED);
  const [activeCategoryTab, setActiveCategoryTab] = useState<'All' | 'PlatformBuiltIn' | 'EnterprisePrivate' | 'ThirdPartyAPI' | 'Deployed' | 'Archived'>('All');
  const [searchTerm, setSearchTerm] = useState('');

  // 4.1 Modals & Metadata editor States
  const [editingModel, setEditingModel] = useState<DetailedModel | null>(null);

  // 4.2 Model Import States
  const [importMethod, setImportMethod] = useState<'local' | 'cloud' | 'api'>('local');
  const [uploadProgress, setUploadProgress] = useState(-1); // -1: Not started
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string; checksum: string } | null>(null);
  
  // Weights Validation Checks
  const [integrityPassed, setIntegrityPassed] = useState(false);
  const [autoMetaChecked, setAutoMetaChecked] = useState<{ arch: string; vocab: string; verified: boolean } | null>(null);
  const [securityPassed, setSecurityPassed] = useState<boolean | null>(null);
  const [importLogTerminal, setImportLogTerminal] = useState<string[]>([]);
  
  // Custom Cloud/API parameters
  const [cloudUrl, setCloudUrl] = useState('s3://weights-dump/huggingface/llama-3.1-8b-instruct.safetensors');
  const [apiEndpoint, setApiEndpoint] = useState('http://ollama-vllm.inference-cluster.internal:11434/api');
  const [apiToken, setApiToken] = useState('Bearer enterprise_auth_key_820fa90bc');

  // Multi-import items state
  const [importList, setImportList] = useState<{ file: string; status: 'Ready' | 'Loaded' }[]>([
    { file: 'config.json', status: 'Ready' },
    { file: 'tokenizer.model', status: 'Ready' },
    { file: 'model-00001-of-00004.safetensors', status: 'Ready' }
  ]);

  // 4.3 Model Training States
  const [trainBaseModel, setTrainBaseModel] = useState('m-03');
  const [trainDataset, setTrainDataset] = useState('refund_dialogues_sft_10k.json');
  const [trainMethod, setTrainMethod] = useState<'QLoRA' | 'LoRA' | 'SFT' | 'DPO'>('QLoRA');
  const [learningRate, setLearningRate] = useState<string>('2e-5');
  const [epochs, setEpochs] = useState<number>(3);
  const [batchSize, setBatchSize] = useState<number>(32);
  const [validationSplit, setValidationSplit] = useState<number>(10); // 10%
  const [gpuCluster, setGpuCluster] = useState('cluster-h800-8s');
  
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [trainingLogs, setTrainingLogs] = useState<string[]>([]);
  const [trainingLoss, setTrainingLoss] = useState<number>(1.25);
  const [activeStep, setActiveStep] = useState(0);

  // Training Task Queue simulation state
  const [trainingQueue, setTrainingQueue] = useState([
    { id: 'T-9812', name: '阿里千问 Qwen-7B 极限客服微调', dataset: 'Refund_Intent_SFT', gpu: 'RTX 4090 pool', state: 'Queued' }
  ]);

  // 4.4 Model Optimize States
  const [optModelSelect, setOptModelSelect] = useState('m-03');
  const [optMethod, setOptMethod] = useState<'quant' | 'distill' | 'prune'>('quant');
  const [optQuantAlgo, setOptQuantAlgo] = useState<'AWQ' | 'GPTQ' | 'GGUF'>('AWQ');
  const [optQuantBits, setOptQuantBits] = useState<'INT4' | 'INT8'>('INT4');
  const [optCompressRatio, setOptCompressRatio] = useState(60); // Pruning width ratio %
  const [optTeacherModel, setOptTeacherModel] = useState('m-01'); // Gemini Pro
  
  // Compile optimizer task progress
  const [optProgress, setOptProgress] = useState(-1);
  const [optIsRunning, setOptIsRunning] = useState(false);
  const [optSymmetricMetrics, setOptSymmetricMetrics] = useState<{
    originalSize: string; optimizedSize: string;
    originalAcc: string; optimizedAcc: string;
    originalSpeed: string; optimizedSpeed: string;
  } | null>(null);

  // 4.5 Model Deploy States
  const [deployModelId, setDeployModelId] = useState('m-03');
  const [deployLocation, setDeployLocation] = useState<'Cloud' | 'Edge' | 'Hybrid'>('Cloud');
  const [deployGpuInstance, setDeployGpuInstance] = useState('Nvidia-L4');
  const [deployReplicas, setDeployReplicas] = useState({ min: 1, max: 8 });
  const [deployScaleMetric, setDeployScaleMetric] = useState('QPS');
  const [deployMaxConcurrency, setDeployMaxConcurrency] = useState(120);
  const [deployTimeoutMs, setDeployTimeoutMs] = useState(15000); // 15秒
  const [deployAuthSecret, setDeployAuthSecret] = useState('Bearer t_vllm_jwt_9a8dfb01fba239ab');
  
  const [deployStatus, setDeployStatus] = useState<'Idle' | 'Deploying' | 'Live' | 'Stopped'>('Live');
  const [deployLogTerminal, setDeployLogTerminal] = useState<string[]>([
    `[vLLM Engine] Initializing model meta-llama/Meta-Llama-3-70B-Instruct`,
    `[vLLM Engine] Running KV Cache memory allocating: limits=90%`,
    `[vLLM Engine] Continuous Batching & PagedAttention kernel load successful`,
    `[Sys] Service mapped to routing ingress port 3000. JWT Auth enforced.`
  ]);

  // Model Playground UI inside Deploy tab
  const [sandboxPromptInput, setSandboxPromptInput] = useState('');
  const [sandboxChatHistory, setSandboxChatHistory] = useState([
    { role: 'user', text: '你好，可以用一句话概括 Llama-3 的工作能力吗？' },
    { role: 'assistant', text: '你好！Llama-3 是由 Meta 推出的大语言模型，具备极为强大且多任务对齐的通用逻辑推理。在本系统内它主要分配至高优先级的合规判断及高风险合同比对任务。' }
  ]);
  const [sandboxGenerating, setSandboxGenerating] = useState(false);

  // 4.6 Model Evaluate states
  const [evalDatasetSelect, setEvalDatasetSelect] = useState('GSM8K_eCommerce_Ver');

  // 4.7 推理算力池 states
  const [gpuNodes, setGpuNodes] = useState([
    { id: 'Inference-Node-A', ip: '10.24.120.1', model: 'Nvidia A100(80G)', count: 8, cpuLoad: '42%', ramLoad: '64%', vramLoad: '90%', activeTasks: 14, temp: '72°C', status: 'Active' },
    { id: 'Inference-Node-B', ip: '10.24.120.2', model: 'Nvidia H800(80G)', count: 4, cpuLoad: '82%', ramLoad: '70%', vramLoad: '96%', activeTasks: 18, temp: '76°C', status: 'Active' },
    { id: 'Inference-Node-C', ip: '10.24.120.3', model: 'Nvidia L4(24G)', count: 16, cpuLoad: '0%', ramLoad: '12%', vramLoad: '0%', activeTasks: 0, temp: '38°C', status: 'Idle' },
    { id: 'Inference-Node-D', ip: '10.24.120.4', model: 'Nvidia T4(16G)', count: 8, cpuLoad: '15%', ramLoad: '40%', vramLoad: '32%', activeTasks: 2, temp: '48°C', status: 'Active' }
  ]);
  const [computeAuditQueue, setComputeAuditQueue] = useState<string[]>([
    `[12:00:10] 算力调度：通过 HPA 自动扩展机制，拉起 [Inference-Node-A] 的 2 卡 slots 以应付 API 峰值QPS`,
    `[11:45:12] 云安全拦截：由于 [Inference-Node-C] 核心温度达到 82°C 告警闸阀触发，临时阻断算力任务推送并转至Node-B`,
    `[10:30:11] 静态调度器：企业超级算力容器 Llama-3-70B 微服务就绪并成功挂载于 A100 分区池上`
  ]);

  // Model selection and query helpers
  const filteredModels = useMemo(() => {
    return models.filter(m => {
      const matchSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          m.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = activeCategoryTab === 'All' || 
                        (activeCategoryTab === 'Deployed' && m.status === 'Deployed') ||
                        (activeCategoryTab === 'Archived' && m.status === 'Offline') ||
                        (m.source === activeCategoryTab);
      return matchSearch && matchCat;
    });
  }, [models, activeCategoryTab, searchTerm]);

  // 4.1 Actions
  const handleModelEditSave = () => {
    if (!editingModel) return;
    setModels(prev => prev.map(m => m.id === editingModel.id ? editingModel : m));
    setEditingModel(null);
    alert('模型更改保存成功！');
  };

  const handleArchiveModel = (id: string) => {
    setModels(prev => prev.map(m => m.id === id ? { ...m, status: 'Offline', source: 'Archived' } : m));
    alert('已成功归档模型。可在“已归档模型”切分页下调出或者彻底物理消除。');
  };

  const handleDeleteModel = (id: string) => {
    if (confirm('【高危模型安全拦截】彻底清除模型权重映像代表所有挂接到该底座的智能体功能将直接阻断，核验密码校验无异吗？')) {
      setModels(prev => prev.filter(m => m.id !== id));
      alert('已删除。');
    }
  };

  // 4.2 Local File drag n drop simulation
  const triggerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const triggerLocalDropCheck = (e: React.DragEvent) => {
    e.preventDefault();
    handleUploadSimulation('merged_llama_sft_refund.safetensors', '14.2 GB');
  };

  const handleUploadSimulation = (name: string, size: string) => {
    setUploadedFile({
      name,
      size,
      checksum: 'sha256_b1e0f92ff903cdecba0e90fcdab034e9'
    });
    setUploadProgress(0);
    setIntegrityPassed(false);
    setAutoMetaChecked(null);
    setSecurityPassed(null);
    setImportLogTerminal([`[info] 文件已绑定，启动本地断点直传协议`]);

    let prog = 0;
    const interval = setInterval(() => {
      prog += 25;
      setUploadProgress(prog);
      if (prog >= 100) {
        clearInterval(interval);
        setIntegrityPassed(true);
        setImportLogTerminal(prev => [
          ...prev,
          `[${new Date().toLocaleTimeString()}] ✓ 文件传输安全通道打通 100% 已安全解压...`,
          `[info] SHA-251 数据完整性 CRC 握手通过`,
          `[info] 正在执行 Python Pickle 后门敏感指令/远程代码安全审查 (Safety Scan) ...`
        ]);

        // Trigger dynamic auto metadata check
        setTimeout(() => {
          setSecurityPassed(true);
          setAutoMetaChecked({
            arch: 'LlamaForCausalLM (权重基础骨骼兼容)',
            vocab: '32,000 大全词汇集 (Tokenizer.model)',
            verified: true
          });
          setImportLogTerminal(prev => [
            ...prev,
            `[✓ SECURITY APPROVED] 敏感系统依赖比对完成，未在 PyTorch checkpoints 中发现非法执行指令序列。`,
            `[info] 发现模型骨骼层宽: 32 heads | 词集大小: 32000`,
            `[info] 模型依赖校验：与 transformers 版本 >= 4.43 完美连通`,
            `[info] 一切安全。登记就绪。可通过一键导入合并。`
          ]);
        }, 1000);
      }
    }, 500);
  };

  const executeMergeImport = () => {
    if (!uploadedFile) return;
    const newM: DetailedModel = {
      id: `m-imported-${Date.now()}`,
      name: uploadedFile.name.replace('.safetensors', '').substring(0, 22),
      provider: '本地企业上传',
      type: 'LLM',
      status: 'Offline', // Awaiting compile deploy
      latency: 160,
      tokensPerSec: 64,
      costPerMillion: 0.12,
      source: 'EnterprisePrivate',
      version: 'v1.0.0',
      parameters: '7B / 8B Scale',
      fileFormat: 'Safetensors',
      size: uploadedFile.size,
      computeReq: '1 x RTX 4090',
      accuracy: 94.2,
      createdAt: new Date().toISOString().substring(0, 10),
      updatedAt: new Date().toISOString().substring(0, 10)
    };
    setModels(prev => [newM, ...prev]);
    alert(`【企业模型注册成功】“${newM.name}” 已正式挂接编入底层数据库！可在下方部署或者评估中心直接调起算力。`);
    setUploadedFile(null);
    setUploadProgress(-1);
    setIntegrityPassed(false);
    setAutoMetaChecked(null);
    setSecurityPassed(null);
  };

  // 4.3 Training SFT Task Simulation
  const handleStartTraining = () => {
    setIsTraining(true);
    setTrainingLogs([
      `[${new Date().toLocaleTimeString()}] 调度超大规模 GPU 微调群启动...`,
      `[info] 正式载入训练大底座骨架模式: ${trainBaseModel}`,
      `[info] 绑定标注完备的数据集 file: ${trainDataset}`,
      `[info] 显卡池分配：[${gpuCluster}] 分布式 2 Node 并发加载，QLoRA 并发位宽设置为 4-bit 算术合并`
    ]);
    setTrainingLoss(1.35);
    setActiveStep(1);

    let currentEpoch = 1;
    let currentLoss = 1.35;
    const timer = setInterval(() => {
      if (currentEpoch >= epochs) {
        clearInterval(timer);
        setIsTraining(false);
        setTrainingLogs(p => [
          ...p,
          `[✓ Epoch ${epochs}/${epochs}] step_loss: ${currentLoss.toFixed(4)} | 收敛达到指定安全阈值`,
          `[System Finish] 顺利完成。模型参数量合并微调 safetensors 已经持久化保存至 K8s MinIO 文件桶上。`,
          `[Checkpoints] 注册名称建议：Meta-Llama-SFT-FineTuned-${Date.now().toString().substring(6)}`
        ]);
        
        // Add SFT result model to list
        const sftM: DetailedModel = {
          id: `m-sft-${Date.now()}`,
          name: `Llama3-SFT-Refund-Tuned-${Date.now().toString().substring(10)}`,
          provider: '本厂自主微调',
          type: 'LLM',
          status: 'Offline',
          latency: 110,
          tokensPerSec: 78,
          costPerMillion: 0.08,
          source: 'EnterprisePrivate',
          version: 'v1.0.0-sft',
          parameters: '70B (LoRA)',
          fileFormat: 'Safetensors',
          size: '14.2 GB',
          computeReq: '1 x A100(80G)',
          accuracy: 97.9,
          createdAt: new Date().toISOString().substring(0, 10),
          updatedAt: new Date().toISOString().substring(0, 10)
        };
        setModels(prev => [sftM, ...prev]);
        return;
      }
      currentLoss = Math.max(0.12, currentLoss - 0.35 + Math.random() * 0.1);
      setTrainingLoss(currentLoss);
      setTrainingLogs(p => [
        ...p,
        `[Epoch ${currentEpoch}/${epochs}] step_loss: ${currentLoss.toFixed(4)} | 学习率: ${learningRate} | 命中衰减梯度`
      ]);
      currentEpoch++;
    }, 1000);
  };

  // 4.4 Model Quantization Optimizer
  const triggerOptimizationTask = () => {
    setOptIsRunning(true);
    setOptProgress(0);
    setOptSymmetricMetrics(null);

    let prog = 0;
    const interval = setInterval(() => {
      prog += 20;
      setOptProgress(prog);
      if (prog >= 100) {
        clearInterval(interval);
        setOptIsRunning(false);
        setOptSymmetricMetrics({
          originalSize: '145 GB 原始大文件',
          optimizedSize: optMethod === 'quant' ? '32 GB (int4) 压缩包' : '38 GB 轻量化',
          originalAcc: '94.1% 生效打分',
          optimizedAcc: '93.8% (温和衰减仅0.3%)',
          originalSpeed: '42 tokens/sec',
          optimizedSpeed: '124 tokens/sec (极速吞吐大跃升 +195%)'
        });
        alert('【系统优化完成】精细化压缩完毕。已自动注册生成全新轻量化微服务底盘镜像。');
        
        // Update list status if matched
        setModels(prev => prev.map(m => m.id === optModelSelect ? { ...m, name: `${m.name}-Quantized` } : m));
      }
    }, 500);
  };

  // 4.5 Interactive Deploy Sandbox Playground testing command
  const sendSandboxPromptMessage = () => {
    if (!sandboxPromptInput.trim()) return;
    const prompt = sandboxPromptInput;
    setSandboxChatHistory(prev => [...prev, { role: 'user', text: prompt }]);
    setSandboxPromptInput('');
    setSandboxGenerating(true);

    setTimeout(() => {
      let responseText = '这是一条虚拟智能体模拟输出。我已接收到关于退款拦截及售后意图判断的问题，判定该事件为“未发货拒收”，已经按规则生成极速结算方案。';
      if (prompt.includes('退款') || prompt.includes('钱')) {
        responseText = '【智能体合规风控判定】自动评判用户分数为 85，该售后笔数单价大于 200，模型判定可执行安全极速赔偿，自动提交付款流水 sk_refund_8902.';
      } else if (prompt.includes('编写') || prompt.includes('代码')) {
        responseText = '【系统开发者提示】以下为自动编译挂载的 Python JSON API 流：\n```python\nimport requests\nto_refund(order_id="9021a", amount=12.50)\n```';
      }
      setSandboxChatHistory(prev => [...prev, { role: 'assistant', text: responseText }]);
      setSandboxGenerating(false);
    }, 700);
  };

  return (
    <div className="space-y-6">
      
      {/* 4.1 模型列表 */}
      {currentSubTab === 'model-list' && (
        <div id="section-4-1-model-list" className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-600" />
                企业统一模型注册中心(LLM Registers)
              </h2>
              <p className="text-xs text-slate-500">
                支持管理平台原生 SaaS 旗舰底座、企业本地物理服务器微调 safetensors 重器、以及高精度向量搜索和轻量阻断机制。
              </p>
            </div>
            
            <button 
              onClick={() => {
                alert('【模型注册小秘书】请进入顶层左侧“模型导入”菜单，通过 PT/Safetensors 等直接上传挂载您的私有底座。');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white font-semibold text-xs rounded-lg hover:bg-slate-900 cursor-pointer transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              注册新模型
            </button>
          </div>

          {/* Model Categories Tabs Grid */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-2">
            <div className="flex flex-wrap gap-1 border border-slate-200/60 p-1 bg-slate-50 rounded-lg">
              {[
                { k: 'All', n: '所有类型模型' },
                { k: 'PlatformBuiltIn', n: '平台内置 (Embed/Rerank)' },
                { k: 'EnterprisePrivate', n: '企业私有微调 (SFT)' },
                { k: 'ThirdPartyAPI', n: '第三方旗舰 API' },
                { k: 'Deployed', n: '已运行/热部署服务' },
                { k: 'Archived', n: '到期已归档冷存储' }
              ].map(tab => (
                <button 
                  key={tab.k}
                  onClick={() => setActiveCategoryTab(tab.k as any)}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    activeCategoryTab === tab.k 
                      ? 'bg-indigo-600 text-white shadow-xs' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.n}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
              <input 
                type="text"
                placeholder="搜索模型名称 / 提供厂商"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3 py-1.5 rounded-lg text-xs focus:outline-indigo-500 font-medium"
              />
            </div>
          </div>

          {/* Graphical list Grid table */}
          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold font-mono">
                  <th className="p-3">模型名称 & 实标代码</th>
                  <th className="p-3">骨骼参数规模</th>
                  <th className="p-3">格式校验位</th>
                  <th className="p-3">磁盘估重/托管</th>
                  <th className="p-3">所需分布式算力</th>
                  <th className="p-3">首TOKEN吞吐TTFT</th>
                  <th className="p-3">综合胜率评测</th>
                  <th className="p-3">当前状态</th>
                  <th className="p-3 text-right">生命周期</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredModels.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center p-8 text-slate-400 italic font-mono">
                      无匹配模型的记录，请切换侧页过滤器。
                    </td>
                  </tr>
                ) : (
                  filteredModels.map(m => (
                    <tr key={m.id} className="hover:bg-slate-50/50 transition-all font-sans">
                      <td className="p-3">
                        <div className="flex items-center gap-2.5">
                          <span className="p-2 bg-indigo-55 rounded text-indigo-700 font-bold font-mono">
                            M
                          </span>
                          <div>
                            <span className="font-bold text-slate-900 block font-mono text-[13px]">{m.name}</span>
                            <span className="text-[10px] text-slate-400 block font-mono mt-0.5">{m.provider} &bull; {m.type}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-700">{m.parameters}</td>
                      <td className="p-3">
                        <span className="p-1 px-1.5 bg-slate-100 border border-slate-150 text-[10px] font-mono text-slate-500 rounded font-bold">
                          {m.fileFormat}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-medium text-slate-650">{m.size}</td>
                      <td className="p-3 font-mono text-[10px] text-slate-600 font-bold">{m.computeReq}</td>
                      <td className="p-3 font-mono">
                        {m.latency > 0 ? (
                          <div>
                            <div>{m.latency}ms <span className="text-[9px] text-slate-400">(TTFT)</span></div>
                            <div className="text-[10px] text-slate-450">{m.tokensPerSec} tokens/s</div>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">休眠拦截</span>
                        )}
                      </td>
                      <td className="p-3 font-mono font-bold text-indigo-600">
                        {m.accuracy}% <span className="text-[9px] text-slate-400 font-medium font-sans">胜率</span>
                      </td>
                      <td className="p-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          m.status === 'Deployed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                          m.status === 'Offline' ? 'bg-slate-100 text-slate-500' :
                          'bg-amber-50 text-amber-600 border border-amber-100'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            m.status === 'Deployed' ? 'bg-emerald-500 animate-pulse' : 
                            m.status === 'Offline' ? 'bg-slate-400' : 'bg-amber-500'
                          }`} />
                          {m.status === 'Deployed' ? '热部署运行' : m.status === 'Offline' ? '安全冷存' : '训练微调中'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => setEditingModel({ ...m })}
                            className="text-indigo-600 hover:text-slate-900 font-bold cursor-pointer"
                          >
                            编辑
                          </button>
                          
                          <button 
                            onClick={() => {
                              alert(`【基准测试】启动多任务胜率(HumanEval/eCommerce)基准验证，算力池正在拉取 MMLU 数据块。大约 5 分钟后在“模型评估”查看报告。`);
                            }}
                            className="text-emerald-700 hover:text-emerald-900 font-bold cursor-pointer"
                          >
                            评估
                          </button>

                          {m.status === 'Deployed' && (
                            <button 
                              onClick={() => handleArchiveModel(m.id)}
                              className="text-indigo-400 hover:text-rose-600 font-bold cursor-pointer"
                              title="移入归档冷库"
                            >
                              归档
                            </button>
                          )}

                          <button 
                            onClick={() => handleDeleteModel(m.id)}
                            className="text-rose-500 hover:text-red-700 font-bold cursor-pointer"
                          >
                            物理删除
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

      {/* Edit Model Metadata config Modal */}
      {editingModel && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-50">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 shadow-xl">
            <h3 className="font-bold text-slate-900 text-sm">编辑模型属性参数登记</h3>
            
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-500 font-medium">模型显示别名</label>
                <input 
                  type="text" 
                  value={editingModel.name}
                  onChange={e => setEditingModel({ ...editingModel, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">参数规模 (e.g. 70B)</label>
                  <input 
                    type="text" 
                    value={editingModel.parameters}
                    onChange={e => setEditingModel({ ...editingModel, parameters: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">所需算力配置</label>
                  <input 
                    type="text" 
                    value={editingModel.computeReq}
                    onChange={e => setEditingModel({ ...editingModel, computeReq: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2 justify-end text-xs pt-2">
              <button onClick={() => setEditingModel(null)} className="px-3 py-1.5 border hover:bg-slate-50 rounded-lg cursor-pointer">取消</button>
              <button onClick={handleModelEditSave} className="px-4 py-1.5 bg-indigo-600 text-white font-bold rounded-lg cursor-pointer">确认保存</button>
            </div>
          </div>
        </div>
      )}

      {/* 4.2 模型导入 */}
      {currentSubTab === 'model-import' && (
        <div id="section-4-2-model-import" className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div>
            <h2 className="text-md font-semibold text-slate-900 flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-600" />
              跨平台异构大模型权重导入管道 (Weights Ingest Pipeline)
            </h2>
            <p className="text-xs text-slate-500">
              通过拖拽 PT 离线包、直引 S3 私有云桶、或 Ollama 开发端口拉取，自动执行大模型合法性结构比对及安全后门检测。
            </p>
          </div>

          <div className="flex border-b border-slate-100 gap-4 pb-1.5 text-xs">
            {[
              { id: 'local', label: '1. 本地权重文件上传' },
              { id: 'cloud', label: '2. 云端远程拉取 (s3/OSS)' },
              { id: 'api', label: '3. API 挂载挂接 (vLLM/Ollama)' }
            ].map(m => (
              <button 
                key={m.id}
                onClick={() => setImportMethod(m.id as any)}
                className={`pb-2 px-1 border-b-2 font-bold transition-all cursor-pointer ${
                  importMethod === m.id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column Input fields */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-4 text-xs">
              
              {importMethod === 'local' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="font-bold text-slate-900">选择或拖拽本地 PT/safetensors</span>
                    <div 
                      onDragOver={triggerDragOver}
                      onDrop={triggerLocalDropCheck}
                      onClick={() => handleUploadSimulation('ecommerce_decision_llama3.pth', '13.8 GB')}
                      className="border-2 border-dashed border-slate-350 p-8 rounded-2xl bg-white hover:bg-slate-50 text-center transition-colors cursor-pointer space-y-2"
                    >
                      <div className="flex justify-center"><Download className="w-8 h-8 text-slate-400" /></div>
                      <div>
                        <strong>点击或将 safetensors 大权重拖入此框</strong>
                        <p className="text-[10px] text-slate-400 mt-1">支持：.pt, .pth, .gguf, .safetensors, .onnx</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 bg-white p-3 rounded-xl border border-slate-200">
                    <strong className="block mb-1 text-slate-800">批量上传依赖文件组件 (0/3):</strong>
                    <div className="space-y-1.5 font-mono text-[10px] text-slate-600">
                      {importList.map((itm, i) => (
                        <div key={i} className="flex justify-between border-b pb-0.5">
                          <span>{itm.file}</span>
                          <span className="text-amber-600 font-bold cursor-pointer hover:text-indigo-600" onClick={() => {
                            setImportList(prev=>prev.map((it, idx)=>idx===i ? {...it, status:'Loaded'} : it));
                          }}>
                            {itm.status === 'Ready' ? '待选上传' : '✓ 传输通过'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {importMethod === 'cloud' && (
                <div className="space-y-3">
                  <span className="font-bold text-slate-900 block">配置云端对象存储 S3/OSS URI：</span>
                  
                  <div className="space-y-1">
                    <label className="text-slate-500 font-medium">持久存储节点 URI 完整路径</label>
                    <input 
                      type="text" 
                      value={cloudUrl} 
                      onChange={e => setCloudUrl(e.target.value)}
                      className="w-full bg-white border border-slate-200 p-2.5 rounded-lg font-mono"
                    />
                  </div>

                  <button 
                    onClick={() => handleUploadSimulation('cloud_import_deepseek_7b.safetensors', '14.0 GB')}
                    className="w-full py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 cursor-pointer"
                  >
                    立刻连接存储卡并拉回权重
                  </button>
                </div>
              )}

              {importMethod === 'api' && (
                <div className="space-y-3">
                  <span className="font-bold text-slate-900 block">登记外部 Ollama / vLLM 微型 API：</span>
                  
                  <div className="space-y-1.5">
                    <label className="text-slate-500 block">BASE ENDPOINT 地址</label>
                    <input 
                      type="text"
                      value={apiEndpoint}
                      onChange={e => setApiEndpoint(e.target.value)}
                      className="w-full bg-white border border-slate-200 p-2 rounded font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500 block">Authorization Header 握手凭证</label>
                    <input 
                      type="password"
                      value={apiToken}
                      onChange={e => setApiToken(e.target.value)}
                      className="w-full bg-white border border-slate-200 p-2 rounded font-mono"
                    />
                  </div>

                  <button 
                    onClick={() => {
                      alert('【握手 Pong 成功】恭喜！网关与测试 Ollama API 正常通路，版本判定完成。自动获取可用宿主 [llama-3-8b-instruct]。');
                      handleUploadSimulation('Ollama_imported_llama3.safetensors', '13.8 GB');
                    }}
                    className="w-full py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 cursor-pointer"
                  >
                    验证接口并拉取目录
                  </button>
                </div>
              )}
            </div>

            {/* Right Columns: Scanning & Execution Logs */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs">
              
              <div className="border-b pb-2 flex justify-between items-center">
                <h4 className="font-bold text-slate-950">模型完整性安全审核机制 (Feeder Diagnostic)</h4>
                {uploadedFile && (
                  <span className="text-[10px] text-slate-400 font-mono">MD5 verified</span>
                )}
              </div>

              {uploadedFile && uploadProgress >= 0 && (
                <div className="p-4 bg-slate-50 rounded-2xl border space-y-3">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span>文件: <b>{uploadedFile.name}</b> ({uploadedFile.size})</span>
                    <span>传输中: {uploadProgress}%</span>
                  </div>

                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-indigo-650 h-full transition-all" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              {/* Checks parameters validation layout */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className={`p-3 rounded-xl border flex flex-col justify-between ${
                  integrityPassed ? 'bg-emerald-50/40 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-100 text-slate-450'
                }`}>
                  <span className="font-bold block mb-1">1. 完整性校验 CRC32</span>
                  {integrityPassed ? (
                    <span className="font-mono flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" /> 通过 Hash校验</span>
                  ) : (
                    <span className="italic">等待传输完毕</span>
                  )}
                </div>

                <div className={`p-3 rounded-xl border flex flex-col justify-between ${
                  autoMetaChecked ? 'bg-emerald-50/40 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-100 text-slate-450'
                }`}>
                  <span className="font-bold block mb-1">2. 骨骼依赖 config 检测</span>
                  {autoMetaChecked ? (
                    <div className="text-[10px] font-mono">
                      <span className="block text-slate-500 truncate">{autoMetaChecked.arch}</span>
                      <span className="block text-slate-500 truncate">{autoMetaChecked.vocab}</span>
                    </div>
                  ) : (
                    <span className="italic">等待分析</span>
                  )}
                </div>

                <div className={`p-3 rounded-xl border flex flex-col justify-between ${
                  securityPassed ? 'bg-emerald-50/40 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-100 text-slate-450'
                }`}>
                  <span className="font-bold block mb-1">3. Unsafe Pickle 反扫描</span>
                  {securityPassed ? (
                    <span className="font-mono flex items-center gap-1"><Check className="w-4 h-4 text-emerald-600 shrink-0" /> 零安全后门</span>
                  ) : (
                    <span className="italic">等待安全扫描</span>
                  )}
                </div>
              </div>

              {/* Logs term display */}
              <div className="bg-slate-950 p-4 rounded-xl font-mono text-[10px] text-slate-200 h-36 overflow-y-auto space-y-1 select-all">
                {importLogTerminal.length === 0 ? (
                  <span className="text-slate-500 italic mt-8 block text-center">[System] 等待权重绑定上传以执行语法 AST 安全探测...</span>
                ) : (
                  importLogTerminal.map((log, i) => <div key={i}>{log}</div>)
                )}
              </div>

              {securityPassed && (
                <div className="p-3 bg-indigo-50 border border-indigo-150 rounded-xl flex items-center justify-between animate-fade-in text-[11px] font-sans">
                  <span className="text-slate-700 font-medium">一切安全已就位。现在可执行合并，将新模型加入可选列表中：</span>
                  <button 
                    onClick={executeMergeImport}
                    className="px-4 py-1.5 bg-indigo-600 hover:bg-slate-900 text-white font-bold rounded-lg cursor-pointer transition-all"
                  >
                    确认登记并合并
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4.3 模型训练 */}
      {currentSubTab === 'model-train' && (
        <div id="section-4-3-model-training" className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div>
            <h2 className="text-md font-semibold text-slate-900 flex items-center gap-2">
              <Flame className="w-5 h-5 text-indigo-600 animate-pulse" />
              分布式大模型微调训练场 (eCommerce SFT / QLoRA Console)
            </h2>
            <p className="text-xs text-slate-500">
              通过高级参数重组 LoRA，挂接干净标注售后退款、法务翻译对话语料，利用 GPU 分布式对齐快速获得极高业务拟合胜率。
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Knob controllers */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-4 text-xs font-sans">
              <span className="font-bold text-slate-950 block border-b pb-1.5">1. 设置分布式微调任务</span>

              <div className="space-y-1">
                <label className="text-slate-500 font-semibold">选择微调基础骨干模型</label>
                <select 
                  value={trainBaseModel}
                  onChange={e => setTrainBaseModel(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                >
                  <option value="m-03">Meta-Llama-3-70B-Instruct (自建开源核心)</option>
                  <option value="m-04">Qwen-2.5-14B-Instruct (中文逻辑最优)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-semibold">选择标注 SFT 干净数据集</label>
                <select 
                  value={trainDataset}
                  onChange={e => setTrainDataset(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                >
                  <option value="refund_intent_sft_10k.json">eCommerce_Refund_SFT_Dialog_10K.json (电商售后 1 万条)</option>
                  <option value="law_translation_12k.json">Law_Clauses_Translation_CN_EN_12K.json (法务对照 1.25万条)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-500 font-semibold">微调训练算法</label>
                  <select 
                    value={trainMethod}
                    onChange={e => setTrainMethod(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                  >
                    <option value="QLoRA">QLoRA 4x bit 并行</option>
                    <option value="LoRA">LoRA 标准权合并</option>
                    <option value="SFT">全参数 SFT 人工指导</option>
                    <option value="DPO">DPO 人类偏好直接强化</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-500 font-semibold">GPU 算力节点分配</label>
                  <select 
                    value={gpuCluster}
                    onChange={e => setGpuCluster(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono text-[11px]"
                  >
                    <option value="cluster-h800-8s">Cluster_B (2路 H800 node)</option>
                    <option value="cluster-a100-4s">Cluster_A (4x A100-s02)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t pt-3">
                <div className="space-y-1">
                  <label className="text-slate-500 font-semibold">学习率 (LR)</label>
                  <input type="text" value={learningRate} onChange={e => setLearningRate(e.target.value)} className="w-full bg-white border p-1 rounded font-mono font-bold" />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 font-semibold">验证集比 (%)</label>
                  <input type="number" value={validationSplit} onChange={e => setValidationSplit(parseInt(e.target.value) || 10)} className="w-full bg-white border p-1 rounded font-mono font-bold" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-500 font-semibold">批次大小 (Batch)</label>
                  <input type="number" value={batchSize} onChange={e => setBatchSize(parseInt(e.target.value) || 32)} className="w-full bg-white border p-1 rounded font-mono font-bold" />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 font-semibold">训练轮数 (Epoch)</label>
                  <input type="number" value={epochs} onChange={e => setEpochs(parseInt(e.target.value) || 3)} className="w-full bg-white border p-1 rounded font-mono font-bold" />
                </div>
              </div>

              {!isTraining ? (
                <button 
                  onClick={handleStartTraining}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-slate-900 text-white font-bold rounded-lg text-center cursor-pointer transition-colors"
                >
                  启动分布式 LoRA 微调
                </button>
              ) : (
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setIsTraining(false);
                      setTrainingLogs(p => [...p, '[Task Suspended] 人工挂起暂停训练。当前检查点 Epoch 已经全备份。']);
                    }}
                    className="flex-1 py-2 bg-amber-50 border border-amber-200 text-amber-600 font-bold rounded-lg cursor-pointer"
                  >
                    暂停
                  </button>
                  <button 
                    onClick={() => {
                      setIsTraining(false);
                      setTrainingLogs(p => [...p, '[Task Aborted] 精力回收，直接终止，未存盘。']);
                    }}
                    className="flex-1 py-2 bg-rose-50 border border-rose-200 text-rose-600 font-bold rounded-lg cursor-pointer"
                  >
                    终止任务
                  </button>
                </div>
              )}
            </div>

            {/* Visual monitoring and terminal logs */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs font-sans">
              <span className="font-bold text-slate-800 block border-b pb-1.5">2. 训练梯度下降(Step Loss) 实时监视器</span>

              <div className="h-44 bg-slate-950 rounded-xl p-4 flex flex-col justify-between text-slate-400 font-mono text-[9px] relative">
                <div className="flex justify-between items-center text-[10px] text-slate-400 border-b border-slate-900 pb-1">
                  <span>实时 Loss: <strong className="text-rose-400 font-bold">{isTraining ? trainingLoss.toFixed(4) : '0.1242'}</strong></span>
                  <span>目标阈值: 0.1500 (合格线)</span>
                </div>

                <div className="flex-1 relative mt-2">
                  <svg className="w-full h-full" viewBox="0 0 500 100" preserveAspectRatio="none">
                    <line x1="0" y1="20" x2="500" y2="20" stroke="#1e293b" strokeDasharray="3,3" />
                    <line x1="0" y1="50" x2="500" y2="50" stroke="#1e293b" strokeDasharray="3,3" />
                    <line x1="0" y1="80" x2="500" y2="80" stroke="#1e293b" strokeDasharray="3,3" />

                    {/* Decline line */}
                    <path 
                      d={isTraining ? `M 0 10 L 100 80 L 200 45 L 300 25 L 400 15 L 500 ${100 - (trainingLoss * 60)}` : "M 0 85 L 100 45 L 200 25 L 300 15 L 400 12 L 500 8"}
                      fill="none" 
                      stroke="rgb(244, 63, 94)" 
                      strokeWidth="3.5" 
                      strokeLinecap="round" 
                    />
                  </svg>
                </div>

                <div className="flex justify-between text-slate-500 text-[8px] pt-1">
                  <span>Epoch 1 (Start)</span>
                  <span>Epoch 2</span>
                  <span>Epoch {epochs} (Final)</span>
                </div>
              </div>

              {/* Streaming terminal console */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 h-32 overflow-y-auto font-mono text-[10px] text-slate-300">
                {trainingLogs.length === 0 ? (
                  <span className="text-slate-500 italic">[SFT Console] 人在回路监督微调完毕，等待任务触发，实时指令日志将在本终端透出。</span>
                ) : (
                  trainingLogs.map((log, i) => <div key={i}>{log}</div>)
                )}
              </div>

              {/* Queue status */}
              <div className="border-t border-slate-150 pt-3 space-y-2">
                <span className="font-bold text-slate-850 block">微调并发任务排队队列 (Training Queue)</span>
                
                <div className="divide-y divide-slate-100">
                  {trainingQueue.map(q => (
                    <div key={q.id} className="py-2 flex justify-between items-center text-[11px]">
                      <div>
                        <span className="font-bold text-slate-800">{q.name}</span>
                        <span className="text-[10px] text-slate-400 block font-mono">任务ID: {q.id} &bull; 显卡分配: {q.gpu}</span>
                      </div>
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-bold rounded-full text-[9px]">
                        队列等待中
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4.4 模型优化 */}
      {currentSubTab === 'model-optimize' && (
        <div id="section-4-4-model-optimize" className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div>
            <h2 className="text-md font-semibold text-slate-900 flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-indigo-600" />
              高阶大模型量化压缩与剪枝优化加速 (AWQ / Distill Console)
            </h2>
            <p className="text-xs text-slate-500">
              采用激活感知量化 AWQ、结构化宽度剪枝、或者教师蒸馏算法，在保持胜率无异的同时，极致节省显存，增加吞吐速。
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Setting controller */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-4 text-xs">
              <span className="font-bold text-slate-900 block border-b pb-1.5 font-sans">1. 选择优化压缩方案</span>

              <div className="space-y-1">
                <label className="text-slate-500 font-semibold font-sans">选择压缩目标模型</label>
                <select 
                  value={optModelSelect} 
                  onChange={e => setOptModelSelect(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                >
                  <option value="m-03">Meta-Llama-3-70B-Instruct (自建 140GB 大权重)</option>
                  <option value="m-04">Qwen-2.5-14B-Instruct (中文 28GB 纯精度)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-semibold font-sans">优化压缩技术实现</label>
                <div className="flex gap-2 pt-1 font-sans">
                  {[
                    { id: 'quant', label: '模型量化 (AWQ/GPTQ)' },
                    { id: 'distill', label: '模型蒸馏 (Distillation)' },
                    { id: 'prune', label: '结构化剪枝 (Pruning)' }
                  ].map(m => (
                    <button 
                      key={m.id}
                      onClick={() => setOptMethod(m.id as any)}
                      className={`flex-1 py-1.5 border hover:bg-slate-100 rounded text-[10px] font-bold cursor-pointer transition-all ${
                        optMethod === m.id ? 'bg-indigo-600 border-indigo-650 text-white' : 'bg-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {optMethod === 'quant' && (
                <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-3 font-sans animate-fade-in">
                  <div className="space-y-1">
                    <label className="text-slate-500">选择压缩精算算法</label>
                    <select value={optQuantAlgo} onChange={e => setOptQuantAlgo(e.target.value as any)} className="w-full border p-1 rounded font-bold">
                      <option value="AWQ">AWQ 激活感知权重 (极其温和、对齐售后)</option>
                      <option value="GPTQ">GPTQ 并行一键剪支 (适合 GPU 加速)</option>
                      <option value="GGUF">GGUF 强行对齐量化 (适合 CPU 离线热泡)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500">舍入压缩位宽</label>
                    <select value={optQuantBits} onChange={e => setOptQuantBits(e.target.value as any)} className="w-full border p-1 rounded font-mono font-bold">
                      <option value="INT4">4-Bit 量化 (节约显存带宽达 72%)</option>
                      <option value="INT8">8-Bit 量化 (完美无损、节约 48% )</option>
                    </select>
                  </div>
                </div>
              )}

              {optMethod === 'distill' && (
                <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-3 font-sans animate-fade-in">
                  <div className="space-y-1">
                    <label className="text-slate-500">指定领航教师模型 (Teacher)</label>
                    <select value={optTeacherModel} onChange={e => setOptTeacherModel(e.target.value)} className="w-full border p-1 rounded font-bold">
                      <option value="m-01">Gemini 1.5 Pro (Google SaaS 模型胜率高)</option>
                      <option value="m-03">Meta-Llama-3-70B-Instruct (自建极限大厂)</option>
                    </select>
                  </div>
                  <p className="text-[10px] text-slate-400 font-sans leading-relaxed">
                    通过 KL 散度与 softmax 信息层蒸馏，自动利用大型教师模型的高胜率输送启发，微调当前的较小模型。
                  </p>
                </div>
              )}

              {optMethod === 'prune' && (
                <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-3 font-sans animate-fade-in">
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <label className="text-slate-500">裁剪比例 (Structural width prune)</label>
                      <strong className="text-indigo-600 font-mono">{optCompressRatio}% 剪除量</strong>
                    </div>
                    <input 
                      type="range"
                      min={10}
                      max={70}
                      step={5}
                      value={optCompressRatio}
                      onChange={e => setOptCompressRatio(parseInt(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {!optIsRunning ? (
                <button 
                  onClick={triggerOptimizationTask}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-slate-900 text-white font-bold rounded-lg text-center cursor-pointer shadow-sm transition-all"
                >
                  启动编译并轻量化输出
                </button>
              ) : (
                <div className="p-2.5 border rounded-xl bg-slate-100 flex items-center justify-center gap-2 animate-pulse">
                  <span className="w-4 h-4 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin"></span>
                  <span className="font-bold text-indigo-700">正在生成轻量化模型，优化进行中 ({optProgress}%) ...</span>
                </div>
              )}
            </div>

            {/* Side block: Side by Side Comparisons */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs font-sans">
              <span className="font-bold text-slate-950 block border-b pb-1.5">2. 编译轻量化前后性能对比一览 (Optimize metrics shift)</span>

              {optSymmetricMetrics ? (
                <div className="space-y-4 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    
                    {/* Weight size */}
                    <div className="p-3 border rounded-xl bg-slate-50 flex flex-col justify-between">
                      <span className="block text-slate-400 text-[10px]">磁盘空间重力变动</span>
                      <strong className="text-rose-500 line-through text-[11px] mt-1">{optSymmetricMetrics.originalSize}</strong>
                      <strong className="text-emerald-600 text-sm mt-0.5 font-bold">{optSymmetricMetrics.optimizedSize}</strong>
                    </div>

                    {/* Accuracy shift */}
                    <div className="p-3 border rounded-xl bg-slate-50 flex flex-col justify-between">
                      <span className="block text-slate-400 text-[10px]">胜率变化</span>
                      <strong className="text-slate-500 font-bold text-[11px] mt-1">{optSymmetricMetrics.originalAcc}</strong>
                      <span className="text-amber-600 font-mono text-[11px] font-bold mt-0.5">{optSymmetricMetrics.optimizedAcc}</span>
                    </div>

                    {/* VRAM / Latency change */}
                    <div className="p-3 border rounded-xl bg-slate-50 flex flex-col justify-between">
                      <span className="block text-slate-400 text-[10px]/snug">平均处理极速提升</span>
                      <strong className="text-slate-500 text-[11px] mt-1">{optSymmetricMetrics.originalSpeed}</strong>
                      <strong className="text-indigo-600 text-sm mt-0.5 font-bold">{optSymmetricMetrics.optimizedSpeed}</strong>
                    </div>

                  </div>

                  <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl space-y-1.5 text-slate-700 leading-normal">
                    <div className="font-bold text-emerald-900 flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      已自动克隆生成全新可用底架
                    </div>
                    <p className="text-[11px] text-slate-650 font-sans">
                      新权重已成功冷存并可用。量化后的 INT4 镜像能够在 <b>只分配单卡 RTX 4090 (24G)</b> 情况下完美秒跑吞吐 QPS。
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center text-slate-400 font-sans italic border border-dashed rounded-2xl bg-slate-50 border-slate-200">
                  等待左侧高精度编译逻辑被触发。完成后，此处将呈现 side-by-side 的磁盘缩率、首字响应TTFT以及资源占比优化评估。
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4.5 模型部署 */}
      {currentSubTab === 'model-deploy' && (
        <div id="section-4-5-model-deployment" className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div>
            <h2 className="text-md font-semibold text-slate-900 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-600" />
              高性能推理容器微服务部署 (vLLM / TensorRT Engine)
            </h2>
            <p className="text-xs text-slate-500">
              调用 K8s 云容器、分配特定的高端 GPU 资源，打通自适应扩缩容阈值，并为您的智能体自动封装对外 JWT 接口鉴权。
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Launch configs upload */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-4 text-xs font-sans">
              <span className="font-bold text-slate-900 block border-b pb-1.5 font-sans">1. 推理底盘运行时配置</span>

              <div className="space-y-1">
                <label className="text-slate-500 font-semibold">部署模型及其权重版本</label>
                <select 
                  value={deployModelId}
                  onChange={e => setDeployModelId(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold"
                >
                  {models.map(m => <option key={m.id} value={m.id}>{m.name} ({m.parameters})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-500 font-semibold">服务器部署环境划分</label>
                  <select 
                    value={deployLocation}
                    onChange={e => setDeployLocation(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                  >
                    <option value="Cloud">云端多活集群</option>
                    <option value="Edge">边缘网关直连</option>
                    <option value="Hybrid">混合自建托管</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-500 font-semibold">绑定 GPU 算力卡规格</label>
                  <select 
                    value={deployGpuInstance}
                    onChange={e => setDeployGpuInstance(e.target.value)}
                    className="w-full bg-white border border-slate-250 p-2 rounded-lg font-mono text-[10px]"
                  >
                    <option value="Nvidia-L4">1 x Nvidia L4 (最节约)</option>
                    <option value="Nvidia-A100">2 x Nvidia A100 (高胜率必备)</option>
                    <option value="Nvidia-H800">4 x Nvidia H800 (爆吞大促专用)</option>
                  </select>
                </div>
              </div>

              {/* HPA sliders */}
              <div className="space-y-1 border-t pt-2">
                <div className="flex justify-between font-mono">
                  <label className="text-slate-500 font-sans">HPA 自动弹缩副本 (Pod Replicas)</label>
                  <span className="font-bold text-slate-800">最小: {deployReplicas.min} | 最大: {deployReplicas.max}</span>
                </div>
                <div className="flex gap-2 text-slate-400 font-mono text-[10px]">
                  <input type="range" min={1} max={4} value={deployReplicas.min} onChange={e => setDeployReplicas({...deployReplicas, min: parseInt(e.target.value)})} className="flex-1 accent-indigo-650 cursor-pointer" />
                  <input type="range" min={4} max={16} value={deployReplicas.max} onChange={e => setDeployReplicas({...deployReplicas, max: parseInt(e.target.value)})} className="flex-1 accent-indigo-650 cursor-pointer" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-500">弹性评定规则</label>
                  <select value={deployScaleMetric} onChange={e => setDeployScaleMetric(e.target.value)} className="w-full border p-1 rounded font-bold">
                    <option value="QPS">QPS 呼入峰值 &gt; 100/s</option>
                    <option value="GPU">显卡负载 &gt; 85%</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500">最大请求并发位限</label>
                  <input type="number" value={deployMaxConcurrency} onChange={e => setDeployMaxConcurrency(parseInt(e.target.value) || 120)} className="w-full border p-1 rounded font-bold font-mono" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-bold block">反代理 API 安全 Bearer 密钥 JWT 覆写</label>
                <div className="flex bg-white border border-slate-200 rounded-lg overflow-hidden p-1">
                  <input type="password" value={deployAuthSecret} disabled className="flex-1 bg-transparent p-1 font-mono text-[10px] text-slate-400" />
                  <button onClick={() => {
                    navigator.clipboard.writeText(deployAuthSecret);
                    alert('密钥JWT已复制！');
                  }} className="px-2 py-0.5 bg-slate-150 hover:bg-slate-200 text-slate-700 rounded text-[10px] cursor-pointer">
                    复制
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setDeployStatus('Deploying');
                    setDeployLogTerminal(p => [...p, `[info] Overriding gateway replica nodes... Connecting cards.`]);
                    setTimeout(() => {
                      setDeployStatus('Live');
                      setDeployLogTerminal(p => [...p, `[✓ LIVESUCCESS] Hot reload fully completed! Service up on ports.`]);
                    }, 1000);
                  }}
                  className="flex-1 py-2 bg-indigo-600 hover:bg-slate-900 text-white font-bold rounded-lg cursor-pointer transition-colors"
                >
                  重新热部署
                </button>
                <button 
                  onClick={() => {
                    setDeployStatus('Stopped');
                    setDeployLogTerminal(p => [...p, `[Shutdown] Power signal executed. Container memory unpinned.`]);
                  }}
                  className="flex-1 py-2 bg-white border border-slate-250 hover:bg-rose-50 text-rose-600 font-medium rounded-lg cursor-pointer"
                >
                  停止容器
                </button>
              </div>
            </div>

            {/* Model Testing Playground inside compilation log */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs font-sans flex flex-col justify-between">
              
              <div className="space-y-2">
                <span className="font-bold text-slate-950 block">部署实时回刷面板与 JWT API 呼出诊断</span>
                
                <div className="bg-slate-950 p-3.5 rounded-xl text-[10px] font-mono text-slate-300 h-32 overflow-y-auto space-y-1">
                  {deployLogTerminal.map((log, i) => <div key={i}>{log}</div>)}
                </div>
              </div>

              {/* Dynamic Playground Chat Sandbox */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2.5">
                <div className="flex justify-between items-center border-b pb-1">
                  <span className="font-bold text-[11px] text-indigo-700 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 shrink-0" />
                    在线极速模型对话调试 (Deploy Sandbox)
                  </span>
                  <span className="text-[9px] font-mono font-semibold bg-emerald-50 text-emerald-600 px-1 border border-emerald-100 rounded">vLLM Server OK</span>
                </div>

                <div className="h-36 overflow-y-auto space-y-2 p-1.5 bg-white rounded-lg border text-[11px]">
                  {sandboxChatHistory.map((chat, i) => (
                    <div key={i} className={`p-1.5 rounded-lg leading-relaxed ${
                      chat.role === 'user' ? 'bg-slate-100 text-slate-800' : 'bg-indigo-50/60 text-slate-700 border border-indigo-100/50'
                    }`}>
                      <strong>{chat.role === 'user' ? '我的提问' : '模型输出'}:</strong> {chat.text}
                    </div>
                  ))}
                  {sandboxGenerating && (
                    <div className="text-amber-600 animate-pulse font-mono text-[10px]">vLLM 正在流式生成解答并统计 tokens-sec (124 t/s)...</div>
                  )}
                </div>

                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="输入测试提示语直接进行大模型会话判断..." 
                    value={sandboxPromptInput}
                    onChange={e => setSandboxPromptInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') sendSandboxPromptMessage(); }}
                    className="flex-1 bg-white border border-slate-200 text-[11px] p-1.5 rounded-lg focus:outline-indigo-500"
                  />
                  <button 
                    onClick={sendSandboxPromptMessage}
                    className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-bold text-[11px] cursor-pointer"
                  >
                    发送呼叫
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4.6 模型评估 */}
      {currentSubTab === 'model-evaluate' && (
        <div id="section-4-6-model-evaluation" className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h2 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-indigo-600" />
                横向大模型基准测试对撞评估 (Benchmark Matrix Report)
              </h2>
              <p className="text-xs text-slate-500">
                通过 GSM8K 运算测试和电商专特对话，评测多套模型对退货拦截、响应延迟 P99、以及物理显存消耗的实战报告。
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium font-sans">评测数据集:</span>
              <select 
                value={evalDatasetSelect}
                onChange={e => setEvalDatasetSelect(e.target.value)}
                className="bg-slate-50 border p-1 rounded-lg focus:outline-indigo-500 font-bold"
              >
                <option value="GSM8K_eCommerce_Ver">eCommerce_QA_HardTest_2K.json</option>
                <option value="MMLU_general">MMLU_General_Reasoning_Subset_1K.json</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-650">
            
            {/* Accuracy bar comparative */}
            <div className="p-5 border border-slate-150 rounded-2xl bg-slate-50/40 space-y-4">
              <span className="font-bold text-slate-950 block text-[13px] font-sans">1. 售后自动判罚判定综合胜率对比 (Task Accuracy %)</span>
              
              <div className="space-y-4">
                {[
                  { name: 'Gemini 1.5 Pro (旗舰 API 霸主)', pct: 98.2, color: 'bg-indigo-600' },
                  { name: 'Llama-3-70B 微调版 (SFT 成果量化)', pct: 97.9, color: 'bg-indigo-500' },
                  { name: '原始纯净 Meta-Llama-3-70B', pct: 94.1, color: 'bg-slate-500' },
                  { name: '阿里千 Qwen-2.5-14B Base', pct: 91.8, color: 'bg-slate-450' }
                ].map((bench, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between font-medium">
                      <span>{bench.name}</span>
                      <strong className="font-mono text-slate-800">{bench.pct}%</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div className={`h-full ${bench.color} rounded-full`} style={{ width: `${bench.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Inference cost comparative */}
            <div className="p-5 border border-slate-150 rounded-2xl bg-slate-50/40 space-y-4">
              <span className="font-bold text-slate-950 block text-[13px] font-sans">2. 每百万字处理实际硬性算力折算成本 (Cost per M tokens)</span>
              
              <div className="space-y-4">
                {[
                  { name: 'Gemini 1.5 Pro (旗舰 API 霸主)', cost: '12.50元 (高租金)', width: '100%', color: 'bg-rose-500' },
                  { name: 'Llama-3-70B 租用 K8s 私服分布式', cost: '6.40元', width: '51%', color: 'bg-amber-500' },
                  { name: 'Llama-3-70B 量化 INT4 本厂单卡', cost: '0.82元 (极其白菜)', width: '7%', color: 'bg-emerald-600' },
                  { name: '阿里千 Qwen-2.5-14B (量化托管)', cost: '1.20元', width: '10%', color: 'bg-emerald-500' }
                ].map((bench, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between font-medium">
                      <span>{bench.name}</span>
                      <strong className="font-mono text-slate-800">{bench.cost}</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div className={`h-full ${bench.color} rounded-full`} style={{ width: bench.width }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Table list comparing more benchmarks */}
          <div className="overflow-x-auto border border-slate-150/60 rounded-xl">
            <table className="w-full text-left text-xs border-collapse font-sans font-medium text-slate-600">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-950 font-bold">
                  <th className="p-3">测算模型 ID</th>
                  <th className="p-3">eCommerce 召回率 %</th>
                  <th className="p-3">ROUGE-L 语义重合比</th>
                  <th className="p-3">P95并发响应延迟</th>
                  <th className="p-3">GPU VRAM 峰值占用</th>
                  <th className="p-3">CPU 使用权重核级</th>
                  <th className="p-3">每笔呼叫 Token 消耗幅</th>
                  <th className="p-3 text-right">综合评估报告下载</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {[
                  { id: 'Llama3-SFT-Refund (我厂微调 INT4)', recall: '98.5%', rouge: '0.892', latency: '110ms', vram: '16.5 GB', cpu: '4.2 %', tokens: '240 tokens', file: 'llama3_sft_report.pdf' },
                  { id: 'Gemini-1.5-Pro (大厂公有云)', recall: '97.2%', rouge: '0.864', latency: '350ms', vram: '0 GB (SaaS)', cpu: 'N/A', tokens: '142 tokens', file: 'gemini1.5pro_report.pdf' },
                  { id: 'Qwen-2.5-14B-Instruct', recall: '94.2%', rouge: '0.812', latency: '98ms', vram: '24.2 GB', cpu: '8.4 %', tokens: '280 tokens', file: 'qwen2.5_report.pdf' }
                ].map((item, i) => (
                  <tr key={i} className="hover:bg-slate-50/50">
                    <td className="p-3 font-medium text-slate-900 font-sans">{item.id}</td>
                    <td className="p-3 text-emerald-600 font-bold">{item.recall}</td>
                    <td className="p-3 text-slate-800 font-bold">{item.rouge}</td>
                    <td className="p-3 text-indigo-700 font-bold">{item.latency}</td>
                    <td className="p-3 text-slate-700">{item.vram}</td>
                    <td className="p-3 text-slate-500">{item.cpu}</td>
                    <td className="p-3 text-slate-600">{item.tokens}</td>
                    <td className="p-3 text-right font-sans">
                      <button 
                        onClick={() => alert(`已生成评估对比 PDF，正在为您启动 [${item.file}] 的下载流程（包含准确率MMLU胜率、BLEU散度图、并发压力断开阻流测试）。`)}
                        className="px-2.5 py-1 bg-white hover:bg-slate-50 border rounded text-slate-650 cursor-pointer text-[10px] font-bold"
                      >
                        导出 PDF 报告
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4.7 推理算力池 */}
      {currentSubTab === 'compute-pool' && (
        <div id="section-4-7-compute-pool" className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h2 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-indigo-600" />
                企业 GPU 算力卡实时群控制台 (Huga-Inference Compute Pool)
              </h2>
              <p className="text-xs text-slate-500">
                集中显示企业自购私有物理服务器、卡遭热度、显存利用水位及负载。支持上线、下线并分配特定的 HPA 自动策略。
              </p>
            </div>

            <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 p-2 text-xs font-bold rounded-xl flex items-center gap-1 shrink-0">
              <Flame className="w-4 h-4 text-emerald-500" />
              <span>GPU 总线健康 (负载均衡调度完成: 268 TFLOPS)</span>
            </div>
          </div>

          {/* Active Nodes Matrix Cards Grid (4.7) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-sans">
            {gpuNodes.map((gpu, idx) => (
              <div key={idx} className="border border-slate-200 rounded-2xl p-4 bg-slate-50 shadow-3xs flex flex-col justify-between h-42">
                
                {/* Header */}
                <div className="flex justify-between items-center border-b pb-1.5 font-semibold text-slate-950 font-mono">
                  <div>
                    <span className="block text-xs">{gpu.id}</span>
                    <span className="text-[9px] text-slate-400 block font-normal">{gpu.ip}</span>
                  </div>
                  
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold ${
                    gpu.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${gpu.status === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                    {gpu.status}
                  </span>
                </div>

                {/* Body stats lists */}
                <div className="py-2 grid grid-cols-2 gap-x-2 gap-y-1 font-mono text-[10px] text-slate-500">
                  <div>底层芯片: <strong className="text-slate-800">{gpu.model}</strong></div>
                  <div>物理数量: <strong className="text-slate-800">{gpu.count} 槽插</strong></div>
                  <div>显存水位: <strong className="text-indigo-600">{gpu.vramLoad}</strong></div>
                  <div>运行热度: <strong className="text-rose-500 font-bold">{gpu.temp}</strong></div>
                  <div>当前容器: <b className="text-indigo-600">{gpu.activeTasks} 门挂</b></div>
                  <div>机房 CPU: <strong className="text-slate-800">{gpu.cpuLoad}</strong></div>
                </div>

                {/* Toggle Node switches */}
                <div className="flex gap-2 pt-1 border-t border-slate-200/50">
                  <button 
                    onClick={() => {
                      setGpuNodes(p => p.map((g, i) => i === idx ? { ...g, status: g.status === 'Active' ? 'Offline' : 'Active' } : g));
                      alert(`正在对 [${gpu.id}] 节点下发平滑排机休眠信号。旧推理路由将平稳回退过渡到其他工作物理卡。`);
                    }}
                    className={`flex-1 py-1 text-[10px] font-bold rounded cursor-pointer transition-all ${
                      gpu.status === 'Active' ? 'bg-rose-50 hover:bg-rose-100 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {gpu.status === 'Active' ? '下线休眠' : '唤醒上线'}
                  </button>
                  <button onClick={() => alert('正在将该物理机插槽算力置为 100% 极速模式。')} className="p-1 px-2 bg-white border text-slate-600 hover:bg-slate-100 rounded text-[9px] font-mono cursor-pointer">
                    极速强冷
                  </button>
                </div>

              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Compute allocation graphics chart */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 lg:col-span-2 text-xs space-y-4 font-sans">
              
              <div className="flex justify-between items-center border-b pb-1.5">
                <span className="font-bold text-slate-900">1. GPU 显存占比占用实时地图 (VRAM map slots)</span>
                <span className="text-[10px] text-slate-400">总计分配: 320 GB 显存 &bull; 剩余算力空闲: 68 TFLOPS</span>
              </div>

              {/* Grid map cells representing cluster cards */}
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
                {Array.from({ length: 32 }).map((_, i) => {
                  let color = 'bg-emerald-500 border-emerald-600'; // Idle
                  let label = '空闲 10G';
                  if (i % 3 === 0) {
                    color = 'bg-indigo-600 border-indigo-700 animate-pulse'; // Loaded with llama-3
                    label = 'Llama-3 (Loaded)';
                  } else if (i % 5 === 0) {
                    color = 'bg-indigo-400 border-indigo-500'; // embed
                    label = 'BgeEmbed';
                  } else if (i % 7 === 0) {
                    color = 'bg-rose-500 border-rose-600'; // Loaded hot
                    label = 'SFT Training';
                  }
                  
                  return (
                    <div 
                      key={i} 
                      className={`h-11 border rounded-lg text-[8px] font-mono p-1 text-white flex flex-col justify-between ${color}`}
                      title={label}
                    >
                      <span className="block font-bold">GPU #{String(i).padStart(2, '0')}</span>
                      <span className="opacity-80 block truncate text-[7px]">{i % 3 === 0 ? 'Busy' : 'Free'}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-4 text-[11px] pt-1">
                <div className="flex items-center gap-1.5"><span className="w-3 h-3 bg-indigo-600 rounded"></span> <span>Llama-3 微服务 (12)</span></div>
                <div className="flex items-center gap-1.5"><span className="w-3 h-3 bg-indigo-400 rounded"></span> <span>向量 Embed 挂载 (4)</span></div>
                <div className="flex items-center gap-1.5"><span className="w-3 h-3 bg-rose-500 rounded"></span> <span>SFT 训练进行中 (2)</span></div>
                <div className="flex items-center gap-1.5"><span className="w-3 h-3 bg-emerald-500 rounded"></span> <span>空闲可用 (14)</span></div>
              </div>
            </div>

            {/* Resources scheduling logs */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 text-xs flex flex-col justify-between">
              
              <div className="space-y-3">
                <span className="font-bold text-slate-900 block border-b pb-2">
                  ⛓ 调度引擎及自动扩缩容审计 (Compute Log Trace)
                </span>
                
                <div className="space-y-2.5 h-48 overflow-y-auto pr-1">
                  {computeAuditQueue.map((log, i) => (
                    <div key={i} className="p-2 border bg-slate-50 rounded-lg text-[9px] font-mono text-slate-600 leading-relaxed">
                      {log}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <span className="font-bold text-slate-800 text-[11px] block mb-1">自动扩缩容联动指标设定</span>
                <p className="text-[10px] text-slate-400 leading-normal">
                  已开启 Prometheus CPU 及 GPU 混合 HPA。若单卡负载持续超 85% 达 60 秒，自举网关将自动在 Node-C 上秒开 2 卡 slots 接种分流。
                </p>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
