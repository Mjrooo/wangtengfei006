import React, { useState } from 'react';
import { 
  Database, 
  Search, 
  Trash2, 
  Plus, 
  Upload, 
  CheckCircle, 
  FileText, 
  AlertTriangle, 
  HelpCircle,
  Sliders,
  Play,
  RotateCcw,
  Zap,
  Lock,
  ArrowRight,
  Eye,
  Settings2,
  Download,
  Copy,
  Edit2,
  RefreshCw,
  Server,
  Share2,
  FileCheck,
  ShieldCheck,
  BarChart3,
  Calendar,
  Layers,
  ChevronDown,
  EyeOff
} from 'lucide-react';
import { Dataset, KnowledgeBase } from '../types';

interface DataManageProps {
  currentSubTab: string;
}

// 5.1 Data catalog item schema
interface DataCatalogItem {
  id: string;
  name: string;
  category: '开发测试数据' | '模型预训练数据' | '用户业务数据' | '系统运行日志' | '知识库数据';
  type: string;
  format: string;
  size: string;
  pool: string;
  tags: string[];
  source: string;
  creator: string;
  createdAt: string;
  updatedAt: string;
  status: '使用中' | '已闲置' | '停用';
  securityLevel: 'S1' | 'S2' | 'S3' | 'S4'; // Security levels
}

const INITIAL_CATALOG: DataCatalogItem[] = [
  { id: 'cat-1', name: 'ecommerce_customer_feedback_sft_10k', category: '开发测试数据', type: '对话微调流', format: 'JSONL', size: '25.4 MB', pool: 'SFT_Hot_Pool_A', tags: ['电商', '客户反馈', 'SFT'], source: '线上业务抓取+清洗', creator: '张强', createdAt: '2026-05-12', updatedAt: '2026-06-20', status: '使用中', securityLevel: 'S2' },
  { id: 'cat-2', name: 'corporate_finance_pretrain_corpus_part3', category: '模型预训练数据', type: '纯文本语料', format: 'TXT', size: '1.42 GB', pool: 'Cold_Storage_Blob', tags: ['财务', '预训练', '法规'], source: '爬虫搜集+合规清洗', creator: '李华', createdAt: '2026-04-01', updatedAt: '2026-06-15', status: '使用中', securityLevel: 'S3' },
  { id: 'cat-3', name: 'user_active_refund_requests_mask_q2', category: '用户业务数据', type: '业务交易单据', format: 'Parquet', size: '112.5 MB', pool: 'Postgres_Mirror_Master', tags: ['脱敏', 'Q2订单', '退款'], source: '财务库CDC同步', creator: '王小明', createdAt: '2026-06-01', updatedAt: '2026-06-22', status: '使用中', securityLevel: 'S4' },
  { id: 'cat-4', name: 'agent_runtime_exceptions_history_june', category: '系统运行日志', type: '排障追踪日志', format: 'Log', size: '48.2 MB', pool: 'Elasticsearch_Logstash', tags: ['运维', '故障', '容器'], source: 'Kubernetes fluent-bit', creator: '系统守护进程', createdAt: '2026-06-01', updatedAt: '2026-06-23', status: '使用中', securityLevel: 'S1' },
  { id: 'cat-5', name: 'legal_retrieval_rag_rules_v2.1', category: '知识库数据', type: '向量文档包', format: 'PDF/Markdown', size: '18.6 MB', pool: 'Milvus_Cluster_Vector', tags: ['法务', '合同限制', 'RAG'], source: '法务部官方文件', creator: '王小明', createdAt: '2026-05-18', updatedAt: '2026-06-21', status: '使用中', securityLevel: 'S3' },
];

const INITIAL_DATASETS: Dataset[] = [
  { id: 'ds-1', name: 'eCommerce_Refund_SFT_Dialog_10K.json', type: 'SFT', size: '12.4MB', recordCount: 10240, status: 'Ready', updatedAt: '2026-06-22' },
  { id: 'ds-2', name: 'Chat_Customer_Support_Evaluation.csv', type: 'RLHF', size: '2.1MB', recordCount: 1540, status: 'Annotation', updatedAt: '2026-06-21' },
  { id: 'ds-3', name: 'Internal_Wiki_Pretrain_Corpus_Raw.txt', type: 'Pretrain', size: '142.0MB', recordCount: 120400, status: 'Preprocessing', updatedAt: '2026-06-15' },
];

const INITIAL_KBS: KnowledgeBase[] = [
  { id: 'kb-1', name: '电商售后与商品退换政策手册知识库', embeddingModel: 'bge-large-zh-v1.5', chunkCount: 1242, fileCount: 4, size: '2.5MB', status: 'Indexed' },
  { id: 'kb-2', name: '企业财务报销合规合规审计法规库', embeddingModel: 'bge-large-zh-v1.5', chunkCount: 3102, fileCount: 12, size: '8.4MB', status: 'Indexed' },
  { id: 'kb-3', name: '法务部对外保密法规则与合规通识库', embeddingModel: 'bge-large-zh-v1.5', chunkCount: 0, fileCount: 1, size: '150KB', status: 'Syncing' },
];

export function DataManage({ currentSubTab }: DataManageProps) {
  // State variables for robust interactivity
  const [catalogList, setCatalogList] = useState<DataCatalogItem[]>(INITIAL_CATALOG);
  const [datasets, setDatasets] = useState<Dataset[]>(INITIAL_DATASETS);
  const [kbs, setKbs] = useState<KnowledgeBase[]>(INITIAL_KBS);

  // Search & Filters state
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState('ALL');
  
  // Create / dataset import forms state
  const [showCreateDatasetModal, setShowCreateDatasetModal] = useState(false);
  const [newDatasetForm, setNewDatasetForm] = useState({
    name: '',
    type: 'SFT' as 'SFT' | 'RLHF' | 'Pretrain',
    source: 'local_upload',
  });

  const [selectedDatasetId, setSelectedDatasetId] = useState<string | null>(null);
  const [datasetPreviewRows, setDatasetPreviewRows] = useState<any[]>([
    { id: 1, prompt: "请问购买超过7天的衣服，扣子掉了能申请退款吗？", response: "根据京东售后政策第二条，非人为造成的撕裂和辅件掉落（如带扣脱落），若在15天包换或保修期内可提交破损换新申请。" },
    { id: 2, prompt: "请提供一下2026Q2差旅报销打车的最高报销额度", response: "2026年第二季度企业补充限制规则规定：单次市内差旅出租车票限额为80元，单日上限150元。" },
    { id: 3, prompt: "对于新成立的分舵，可以自己直接买GPU服务器去微调模型吗？", response: "根据基础算力管理条例，子分支若有超过12核以上的物理硬件调优动作，必须先提报集团IT审计进行二次安全核查。" }
  ]);

  // Annotation Tool state
  const [activeAnnotationIndex, setActiveAnnotationIndex] = useState<number>(0);
  const [annotatedTurnText, setAnnotatedTurnText] = useState<string>(
    '用户: "我的商品都拆坏了，能不能退款？"\nAI: "非常抱歉给您带来不好体验。根据我们的电商售后政策第二条，若产品产生严重人为损毁，通常无法享受无理由全额退。但为您申请 5 元小店体验无门限券，不知您可以接受不？"'
  );
  const [annotationType, setAnnotationType] = useState<'text_classify' | 'entity' | 'qa' | 'image'>('qa');
  const [annotationsList, setAnnotationsList] = useState([
    { id: 'task-1001', name: '客服售后多轮对话精确标注第1期', type: '问答对标注', progress: '78%', status: '进行中', assignedTo: '王梦莹' },
    { id: 'task-1002', name: '法务保密合同核心主体抽取标注', type: '实体标注', progress: '94%', status: '审核中', assignedTo: '张强' },
    { id: 'task-1003', name: '退款单据意图分类微调集核对', type: '文本分类', progress: '100%', status: '已结束', assignedTo: '李华' }
  ]);

  // 5.4 Knowledge Base State
  const [showKBForm, setShowKBForm] = useState(false);
  const [newKBForm, setNewKBForm] = useState({
    name: '',
    embeddingModel: 'bge-large-zh-v1.5',
    chunkSize: 500,
    overlap: 50,
    recallTopK: 3
  });
  const [chunkSize, setChunkSize] = useState<number>(300);
  const [chunkOverlap, setChunkOverlap] = useState<number>(50);

  // Search Vector playground state
  const [vectorQuery, setVectorQuery] = useState<string>('退款');
  const [vectorResults, setVectorResults] = useState<Array<{ text: string; score: number; docName: string; time: number }>>([]);
  
  // Custom Filters for Vector Search tab
  const [searchTargetKB, setSearchTargetKB] = useState('ALL');
  const [searchDocType, setSearchDocType] = useState('ALL');

  // Drag-and-drop file state representation
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // 5.6 Data Security state
  const [securityRules, setSecurityRules] = useState([
    { id: 'sec-1', name: '身份证号码 敏感情报识别', type: '正则模糊', rule: '\\d{14}[0-9X]', status: '已启用', hits: '1,421 次', level: '高' },
    { id: 'sec-2', name: '中国手机序列号 掩码拦截', type: '正则模糊', rule: '(13[0-9]|15[012356789]|18[0-9])\\d{8}', status: '已启用', hits: '4,021 次', level: '中' },
    { id: 'sec-3', name: '物理银行卡槽号 屏蔽替换', type: '算法自动识别', rule: 'AES_SHA_CARD_MASK', status: '已启用', hits: '342 次', level: '高' },
    { id: 'sec-4', name: '家庭详细住址 脱敏掩码', type: 'NER实体提取脱敏', rule: 'LOC_MASK', status: '已停用', hits: '0 次', level: '中' }
  ]);
  const [customRuleInput, setCustomRuleInput] = useState('');
  const [customRuleName, setCustomRuleName] = useState('');

  // 5.7 Backup rules state
  const [backupLogs, setBackupLogs] = useState([
    { id: 'b-1', name: 'incremental_vectordb_snap_20260623_0400', type: '增量备份', time: '今日 04:00', size: '142 MB', status: '成功', progress: 100 },
    { id: 'b-2', name: 'full_minio_blob_snap_20260622_0100', type: '全量备份', time: '2026-06-22 01:00', size: '1.42 GB', status: '成功', progress: 100 },
    { id: 'b-3', name: 'multi_region_remote_audit_backup', type: '异地备份', time: '2026-06-21 02:00', size: '890 MB', status: '成功', progress: 100 },
  ]);

  // Handler functions
  const handleAddNewCatalogItem = () => {
    alert('【添加资源】正在唤醒底层 Postgres/MinIO 注册流程，支持拉取最新外部表格模式。');
  };

  const handleApplyAnnotation = (status: 'Approved' | 'Discarded') => {
    alert(`【标注工具】当前第 ${activeAnnotationIndex + 1} 条样本已打标分类为 [${status === 'Approved' ? '质量佳并采用' : '有瑕疵直接弃用'}]。已将此样本写入 eCommerce_SFT 及 RLHF 数据库。`);
    setActiveAnnotationIndex(prev => prev + 1);
    setAnnotatedTurnText('用户: "我昨天下的单，今天看降价了，能一键申请保价退差额吗？"\nAI: "根据商城保价第二条规则，只要您签收在72h之内，即可在个人中心一键点击「保价」直接由系统秒审返钱差价对账！"');
  };

  const runVectorSearch = () => {
    if (!vectorQuery.trim()) return;
    const start = performance.now();
    const q = vectorQuery.trim();
    // Simulate real database search matching refund, finance, legal keywords
    setTimeout(() => {
      const duration = Math.floor(performance.now() - start) + 42; // realistic 42-100ms
      if (q.includes('退款') || q.includes('赔偿') || q.includes('理赔') || q.includes('退货')) {
        setVectorResults([
          { text: '「第七章·售后理赔规则」实付款低于 500 元的商品，在质量问题合理质检无误后可快速预审退款并提供5元运费优惠券。若满足非人为损毁，退换货运费由商家全权补贴。', score: 0.9412, docName: '京东售后理赔政策手册.pdf', time: duration },
          { text: '「售后拦截细则」第14条。所有退款由财务自动化 Agent 接管后，校验其 risk_score。如果信用分高，则豁免实体核对，实现资金秒级回归原支付渠道。', score: 0.8124, docName: '京东售后理赔政策手册.pdf', time: duration },
          { text: '「企业退货须知」若顾客购买超过 7 天（从签收日起），通常不接受退回。特殊质量评测需由法务中心会签决策书核定进行人工复议。', score: 0.7201, docName: '京东售后理赔政策手册.pdf', time: duration }
        ]);
      } else if (q.includes('报销') || q.includes('发票') || q.includes('财务')) {
        setVectorResults([
          { text: '「差旅报销第二条」市内差旅打车单张发票报销额度限制为 80 元，同一日累计不建议超过 150 元。如果乘坐商务座高铁，必须附带总经理级别会签授权副本。', score: 0.9129, docName: '2026Q2差旅报销补充规定.pdf', time: duration },
          { text: '「补贴餐贴」自研发中心北京分部起，加班餐贴执行实报实销标准，每天每人最大扣减 40 元。由 OA 智能助手秒秒识别电子票面防撞防重。', score: 0.7811, docName: '2026Q2差旅报销补充规定.pdf', time: duration }
        ]);
      } else {
        setVectorResults([
          { text: '「混合召回降级文本块」: 未匹配高关联度的相似向量。我们已启用 Elasticsearch 倒排检索 BM25 词频模式对全量分片索引进行了匹配，此命中相似性较低。', score: 0.4410, docName: '法务部保密协定手册_v2.md', time: duration }
        ]);
      }
    }, 120);
  };

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const name = e.target.files[0].name;
    setIsUploading(true);
    setTimeout(() => {
      setUploadedFiles(prev => [...prev, name]);
      setIsUploading(false);
      setKbs(prev => prev.map(kb => kb.id === 'kb-1' ? { 
        ...kb, 
        chunkCount: kb.chunkCount + 120, 
        fileCount: kb.fileCount + 1, 
        size: '2.9MB' 
      } : kb));
      alert(`【向量化解析成功】加载「${name}」！系统已依据当前分块大小(Chunk:${chunkSize}字符)割切为120个向量片，推入底座 bge-large 向量空间。`);
    }, 1200);
  };

  const handleCreateDatasetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDatasetForm.name.trim()) return;
    const newDs: Dataset = {
      id: `ds-${datasets.length + 1}`,
      name: newDatasetForm.name.endsWith('.json') ? newDatasetForm.name : `${newDatasetForm.name}.json`,
      type: newDatasetForm.type,
      size: '1.2MB',
      recordCount: 450,
      status: 'Ready',
      updatedAt: new Date().toISOString().split('T')[0]
    };
    setDatasets(prev => [newDs, ...prev]);
    setShowCreateDatasetModal(false);
    setNewDatasetForm({ name: '', type: 'SFT', source: 'local_upload' });
    alert('【成功创建】新数据集已挂接到持久化 MinIO 底座。');
  };

  const handleAddNewSecurityRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customRuleRule || !customRuleName) return;
    const newRule = {
      id: `sec-${securityRules.length + 1}`,
      name: customRuleName,
      type: '自定义脱敏',
      rule: customRuleRule,
      status: '已启用',
      hits: '0 次',
      level: '中'
    };
    setSecurityRules(prev => [...prev, newRule]);
    setCustomRuleName('');
    setCustomRuleRule('');
    alert('【安全策略加固】自定义敏感过滤表达式已挂载，已绑定至所有LLM代理的请求出口拦截器！');
  };

  const [customRuleRule, setCustomRuleRule] = useState('');

  const triggerInstantBackup = (type: string) => {
    const id = `b-${backupLogs.length + 1}`;
    const name = `${type === 'full' ? 'full' : 'incremental'}_manual_pack_snap_${Date.now()}`;
    const newBackup = {
      id,
      name,
      type: type === 'full' ? '全量备份' : '增量备份',
      time: '刚刚',
      size: type === 'full' ? '1.85 GB' : '45 MB',
      status: '成功',
      progress: 100
    };
    setBackupLogs(prev => [newBackup, ...prev]);
    alert(`【热备份调度】手动 ${newBackup.type} 已经在后台顺利完成。数据快照存入异地灾备冷仓盘。`);
  };

  // Filter Catalog
  const filteredCatalog = catalogList.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(catalogSearch.toLowerCase()) || 
                          item.tags.some(t => t.toLowerCase().includes(catalogSearch.toLowerCase()));
    const matchesCategory = catalogCategory === 'ALL' || item.category === catalogCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      
      {/* 5.1 DATA CATALOG (数据资源目录) */}
      {currentSubTab === 'data-catalog' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-md font-bold text-slate-900">企业数据核心隔离资源目录</h2>
              <p className="text-xs text-slate-500">将传统业务数据、语料、运行时日志安全分级存储至隔离的存储池物理通道。</p>
            </div>
            <button 
              id="btn-add-resource"
              onClick={handleAddNewCatalogItem} 
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 注册外部数据库/MinIO存储源
            </button>
          </div>

          {/* Quick Category Tab-Filter */}
          <div className="flex flex-wrap gap-2">
            {['ALL', '开发测试数据', '模型预训练数据', '用户业务数据', '系统运行日志', '知识库数据'].map(category => (
              <button
                key={category}
                id={`catalog-tab-${category}`}
                onClick={() => setCatalogCategory(category)}
                className={`px-3 py-1 text-xs rounded-full border transition-all ${
                  catalogCategory === category 
                    ? 'bg-blue-600/10 text-blue-700 border-blue-500 font-medium' 
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {category === 'ALL' ? '全部级别' : category}
              </button>
            ))}
          </div>

          {/* Search box */}
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              id="catalog-search-input"
              type="text"
              placeholder="按资源名或标签搜索数据段..."
              value={catalogSearch}
              onChange={e => setCatalogSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Detailed Catalog Table */}
          <div className="overflow-x-auto border border-slate-150 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-550 font-semibold">
                  <th className="p-3">数据资源名称</th>
                  <th className="p-3">类别分类</th>
                  <th className="p-3">格式 / 格式</th>
                  <th className="p-3">容量大小</th>
                  <th className="p-3">物理存储池</th>
                  <th className="p-3">安全定级</th>
                  <th className="p-3">上电/同步时间</th>
                  <th className="p-3">负责人</th>
                  <th className="p-3 text-right">状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredCatalog.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3">
                      <div>
                        <div className="font-bold text-slate-900 font-mono flex items-center gap-1.5">
                          <Database className="w-3.5 h-3.5 text-slate-400" />
                          {item.name}
                        </div>
                        <div className="flex gap-1 mt-1">
                          {item.tags.map(t => (
                            <span key={t} className="text-[9px] bg-slate-100 text-slate-500 rounded px-1">{t}</span>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[10px] font-medium">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-slate-600">{item.format}</td>
                    <td className="p-3 font-mono text-slate-600">{item.size}</td>
                    <td className="p-3 font-mono text-slate-400">{item.pool}</td>
                    <td className="p-3">
                      <span className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                        item.securityLevel === 'S4' ? 'bg-red-100 text-red-700 border border-red-200' :
                        item.securityLevel === 'S3' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                        item.securityLevel === 'S2' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        安全等级 {item.securityLevel}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-slate-400">{item.updatedAt}</td>
                    <td className="p-3 text-slate-600">{item.creator}</td>
                    <td className="p-3 text-right">
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-bold">
                        <CheckCircle className="w-3.5 h-3.5" /> {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5.2 DATASETS (数据集管理) */}
      {currentSubTab === 'datasets' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-md font-bold text-slate-900">SFT 及 RLHF 训练数据集仓库</h2>
              <p className="text-xs text-slate-500">创建并下载用于大模型下游微调的微调数据集包，支持一键清洗与重复数据剔除等转换服务。</p>
            </div>
            <button 
              id="btn-create-dataset"
              onClick={() => setShowCreateDatasetModal(true)}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 创建数据集/拉取导入
            </button>
          </div>

          {/* Dataset list & Detail inspector panel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">微调数据集</span>
              {datasets.map(ds => (
                <div 
                  key={ds.id} 
                  onClick={() => setSelectedDatasetId(ds.id === selectedDatasetId ? null : ds.id)}
                  className={`p-4 rounded-xl border text-xs cursor-pointer transition-all ${
                    selectedDatasetId === ds.id 
                      ? 'border-blue-500 bg-blue-50/20 shadow-xs' 
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex justify-between font-bold text-slate-900 mb-1 font-mono">
                    <span className="truncate max-w-[180px]">{ds.name}</span>
                    <span className="text-indigo-600 px-1.5 bg-indigo-50 rounded text-[9px] font-bold">{ds.type}</span>
                  </div>
                  <div className="text-slate-400 font-mono text-[10px] space-y-1">
                    <div>容量: {ds.size} &bull; 反馈: {ds.recordCount}轮多轮</div>
                    <div className="flex justify-between items-center pt-2 border-t border-slate-100 mt-2">
                      <span>更新时间: {ds.updatedAt}</span>
                      <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                        ds.status === 'Ready' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>{ds.status === 'Ready' ? '清洗就绪' : '整理清洗中'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Preview and Cleaning Operations */}
            <div className="lg:col-span-2 bg-slate-50/50 rounded-xl border border-slate-250 p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b">
                <div>
                  <h3 className="text-xs font-bold text-slate-800">首层样本实时清洗及校验预览沙箱</h3>
                  <p className="text-[10px] text-slate-400">选择左侧任意数据集开启格式转换、缺失值自补完或合并拆分。</p>
                </div>
                {selectedDatasetId && (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => alert('【清洗算法】成功删除14个重复JSON槽位并补充缺失字段。')}
                      className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 text-[10px] font-bold border rounded"
                    >
                      数据清洗/去重
                    </button>
                    <button 
                      onClick={() => alert('【拆分成功】原集合已按照 80%:20% 拆分为 训练集 和 验证集。')}
                      className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 text-[10px] font-bold border rounded"
                    >
                      数据拆解
                    </button>
                    <button 
                      onClick={() => alert('已将当前数据集转为 standard Alpaca 格式下载中。')}
                      className="px-2 py-1 bg-slate-900 hover:bg-black text-white text-[10px] font-bold rounded flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" /> 下载
                    </button>
                  </div>
                )}
              </div>

              {selectedDatasetId ? (
                <div className="space-y-3">
                  {datasetPreviewRows.map(row => (
                    <div key={row.id} className="p-3 bg-white rounded-lg border text-xs space-y-1.5 font-mono select-text">
                      <div className="text-[11px] text-blue-600 font-bold"><span className="bg-blue-100 text-blue-800 font-sans px-1 rounded mr-1">User</span>{row.prompt}</div>
                      <div className="text-[11px] text-slate-600 leading-relaxed"><span className="bg-slate-100 text-slate-700 font-sans px-1 rounded mr-1">Agent</span>{row.response}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-40 flex flex-col justify-center items-center text-slate-400 italic text-xs">
                  <FileText className="w-10 h-10 text-slate-350 stroke-1 mb-2 animate-pulse" />
                  点击左侧数据集列表名，加载多轮样本预览
                </div>
              )}
            </div>
          </div>

          {/* Create Dataset Form Modal */}
          {showCreateDatasetModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
              <form onSubmit={handleCreateDatasetSubmit} className="bg-white rounded-2xl border p-6 w-full max-w-md space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-sm font-bold text-slate-900">拉取/物理导入新微调集</h3>
                  <button type="button" onClick={() => setShowCreateDatasetModal(false)} className="text-slate-400 hover:text-slate-600">&times;</button>
                </div>
                <div className="space-y-3.5 text-xs">
                  <div className="space-y-1">
                    <label className="text-slate-600 block">新数据集命名</label>
                    <input 
                      type="text" 
                      required
                      placeholder="例如: customer_refund_pair"
                      value={newDatasetForm.name}
                      onChange={e => setNewDatasetForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-slate-50 border p-2 rounded focus:outline-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-600 block">微调模式</label>
                    <select 
                      value={newDatasetForm.type}
                      onChange={e => setNewDatasetForm(prev => ({ ...prev, type: e.target.value as any }))}
                      className="w-full bg-slate-50 border p-2 rounded focus:outline-blue-500"
                    >
                      <option value="SFT">SFT 多轮问答集</option>
                      <option value="RLHF">RLHF 人工对齐反馈集</option>
                      <option value="Pretrain">Pretrain 高纯净背景语料</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-600 block">导入媒介源</label>
                    <select 
                      value={newDatasetForm.source}
                      onChange={e => setNewDatasetForm(prev => ({ ...prev, source: e.target.value }))}
                      className="w-full bg-slate-50 border p-2 rounded focus:outline-blue-500"
                    >
                      <option value="local_upload">拖拽/本地表格 JSON 上传</option>
                      <option value="db_import">数据库 PostgreSQL 同步映射</option>
                      <option value="api_push">REST / RPC 双向抓取</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2 text-xs">
                  <button type="button" onClick={() => setShowCreateDatasetModal(false)} className="px-3 py-1.5 border rounded">取消</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold">立刻合入 MinIO 桶</button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* 5.3 DATA ANNOTATION (数据标注) */}
      {currentSubTab === 'annotation' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div>
            <h2 className="text-md font-bold text-slate-900">人在回路 SFT / RLHF 高质标注工具 (Human-in-the-Loop)</h2>
            <p className="text-xs text-slate-500">向外部标注人员发布打标、实体捕捉或问答对纠错返工，由高级评估专员进行安全双审。</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Task list and distribution */}
            <div className="lg:col-span-1 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">打标任务</span>
                <button 
                  onClick={() => alert('【创建标注】新增一个标注流，已分配给相关质检小组。')}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded"
                >
                  创建标注任务
                </button>
              </div>

              <div className="space-y-2 text-xs">
                {annotationsList.map(item => (
                  <div key={item.id} className="p-3 bg-slate-50 border rounded-xl hover:shadow-3xs">
                    <div className="flex justify-between font-bold text-slate-900 mb-1">
                      <span>{item.name}</span>
                      <span className="text-blue-600">{item.progress}</span>
                    </div>
                    <div className="text-slate-400 text-[10px] flex justify-between pt-1">
                      <span>分类: {item.type} &bull; 负责人: {item.assignedTo}</span>
                      <span className="text-emerald-600 font-bold">{item.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct Editor with classification selection */}
            <div className="lg:col-span-2 bg-slate-55 border rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center border-b pb-2 text-xs text-slate-500">
                <span className="font-bold">标注数据样本-纠偏: sample-dialogue-#{1025 + activeAnnotationIndex}</span>
                <div className="flex items-center gap-1">
                  <span>标注模式:</span>
                  <select 
                    value={annotationType} 
                    onChange={e => setAnnotationType(e.target.value as any)}
                    className="p-1 px-2 border bg-white rounded font-bold"
                  >
                    <option value="qa">多轮问答(Q&A)对齐</option>
                    <option value="text_classify">提示词意图分类 (Text Classify)</option>
                    <option value="entity">法律条文核对/命名实体提取(NER)</option>
                    <option value="image">智能图像质控审核</option>
                  </select>
                </div>
              </div>

              {/* Annotation dynamic workspace UI */}
              <div className="space-y-2 text-xs text-slate-650">
                <label className="text-slate-700 block font-semibold">对话流人工纠偏(您可以自行在此编辑文本，模拟对齐清洗过程)</label>
                <textarea 
                  id="annotation-workspace-textarea"
                  value={annotatedTurnText}
                  onChange={e => setAnnotatedTurnText(e.target.value)}
                  className="w-full bg-white border border-slate-350 font-mono p-4 rounded-xl h-44 border-l-4 border-l-blue-600 focus:outline-blue-600 text-slate-800 leading-relaxed" 
                />
              </div>

              {/* Quality inspection checkboxes */}
              <div className="p-3.5 bg-blue-50/20 border border-blue-100 rounded-xl text-xs space-y-2 text-slate-600">
                <span className="font-bold text-slate-800 block">打标质量检测指标(抽样三审必填)</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <label className="flex items-center gap-1.5"><input type="checkbox" defaultChecked className="accent-blue-600" /> 无明显幻觉</label>
                  <label className="flex items-center gap-1.5"><input type="checkbox" defaultChecked className="accent-blue-600" /> 无违法及暴力导向</label>
                  <label className="flex items-center gap-1.5"><input type="checkbox" defaultChecked className="accent-blue-600" /> 语气中立体面</label>
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs">
                <button 
                  onClick={() => handleApplyAnnotation('Discarded')}
                  className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg font-bold"
                >
                  抛弃此样本/流转返工
                </button>
                <button 
                  onClick={() => handleApplyAnnotation('Approved')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm font-bold cursor-pointer"
                >
                  校核无阻，合入 Alpaca SFT 镜像
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5.4 KNOWLEDGE BASE (知识库管理) */}
      {currentSubTab === 'knowledge-bases' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left part: List and detail metadata */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 p-6 space-y-5">
              <div className="flex justify-between items-center sm:flex-row flex-col gap-2">
                <div>
                  <h2 className="text-md font-bold text-slate-900">企业级多路向量知识库 (Vector RAG)</h2>
                  <p className="text-xs text-slate-500">对企业 PDF、文本、网页和数据库挂载进行动态 Chunk 切片并使用嵌入模型写入向量存储。</p>
                </div>
                <button 
                  onClick={() => setShowKBForm(true)}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> 新建密集知识库
                </button>
              </div>

              {/* Dynamic list of Knowledge Bases */}
              <div className="space-y-3">
                {kbs.map(kb => (
                  <div key={kb.id} className="p-4 rounded-xl border border-slate-150 bg-slate-50/40 hover:bg-slate-50 hover:shadow-3xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-xs">{kb.name}</span>
                        <span className="text-[10px] bg-slate-100 text-slate-700 rounded px-1.5 font-bold font-mono">ID: {kb.id}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono flex flex-wrap gap-x-2.5">
                        <span>嵌入底座: <strong className="text-slate-800">{kb.embeddingModel}</strong></span>
                        <span>关联文档: <strong className="text-slate-800">{kb.fileCount}个</strong></span>
                        <span>数据分块: <strong className="text-slate-800">{kb.chunkCount}片</strong></span>
                        <span>已分配空间: <strong className="text-slate-800">{kb.size}</strong></span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        kb.status === 'Indexed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-100 text-amber-800 animate-pulse'
                      }`}>
                        {kb.status === 'Indexed' ? '索引服务就绪' : 'RAG切片计算中'}
                      </span>
                      <button 
                        onClick={() => alert(`【同步指令】已成功对 ${kb.name} 发起全量爬取和数据对齐快照。`)}
                        className="p-1 text-slate-500 hover:text-slate-800 bg-white border rounded hover:shadow-3xs"
                        title="同步最新更改"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Splitting config panel & instant ingest */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-5">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">分块策略与文档直传向量化</h3>
                <p className="text-[10px] text-slate-400">调整底层 Python 文档自动切割参数，防止大段语义丢失造成的虚假召回。</p>
              </div>

              <div className="space-y-4 text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between font-semibold text-slate-650">
                    <label>单分块长度 (Chunk Size)</label>
                    <span className="text-blue-600 font-mono">{chunkSize} 字符</span>
                  </div>
                  <input 
                    type="range" 
                    min="100" 
                    max="1000" 
                    step="50"
                    value={chunkSize} 
                    onChange={e => setChunkSize(parseInt(e.target.value))} 
                    className="w-full accent-blue-600" 
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-semibold text-slate-650">
                    <label>边缘重叠量 (Overlap)</label>
                    <span className="text-blue-600 font-mono">{chunkOverlap} 字符</span>
                  </div>
                  <input 
                    type="range" 
                    min="10" 
                    max="200" 
                    step="10"
                    value={chunkOverlap} 
                    onChange={e => setChunkOverlap(parseInt(e.target.value))} 
                    className="w-full accent-blue-600" 
                  />
                </div>

                {/* Upload box */}
                <div className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-5 bg-slate-50 text-center relative transition-colors cursor-pointer">
                  <input 
                    type="file" 
                    accept=".pdf,.txt,.md,.docx"
                    onChange={handlePdfUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" 
                  />
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-1" />
                  <span className="text-[11px] font-bold text-slate-700 block">点击或拖拽上传 RAG 新文档</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">支持 PDF, txt, md 格式 15MB 限制</span>
                </div>

                {isUploading && <span className="text-[10px] text-blue-500 animate-pulse block">正在运行底层 Document_Parser 处理中...</span>}

                {uploadedFiles.length > 0 && (
                  <div className="space-y-1 border-t pt-2.5">
                    <span className="text-[10px] font-bold text-slate-500">已成功导入文件 (可在 RAG 沙盒中检索):</span>
                    {uploadedFiles.map(fn => (
                      <span key={fn} className="text-[9px] font-mono text-slate-600 block truncate bg-slate-100 p-1 px-1.5 rounded">{fn}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* New KB form */}
          {showKBForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
              <form onSubmit={e => {
                e.preventDefault();
                if(!newKBForm.name) return;
                const newkb: KnowledgeBase = {
                  id: `kb-${kbs.length + 1}`,
                  name: newKBForm.name,
                  embeddingModel: newKBForm.embeddingModel,
                  chunkCount: 0,
                  fileCount: 0,
                  size: '0 KB',
                  status: 'Syncing'
                };
                setKbs(prev => [...prev, newkb]);
                setShowKBForm(false);
                setNewKBForm({ name: '', embeddingModel: 'bge-large-zh-v1.5', chunkSize: 500, overlap: 50, recallTopK: 3 });
                alert('【建立成功】向量集合底座已被注册。');
              }} className="bg-white rounded-2xl p-6 border w-full max-w-md space-y-4 shadow-xl">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-sm font-bold text-slate-900">创建全新的向量知识库</h3>
                  <button type="button" onClick={() => setShowKBForm(false)} className="text-slate-400">&times;</button>
                </div>
                <div className="space-y-3.5 text-xs">
                  <div className="space-y-1">
                    <label className="text-slate-600 block">知识库名称</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. 2026合规报销条例"
                      value={newKBForm.name}
                      onChange={e => setNewKBForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-slate-50 border p-2 rounded focus:outline-blue-500 font-sans"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-600 block">Embedding 算法嵌入底座模型</label>
                    <select 
                      value={newKBForm.embeddingModel}
                      onChange={e => setNewKBForm(prev => ({ ...prev, embeddingModel: e.target.value }))}
                      className="w-full bg-slate-50 border p-2 rounded"
                    >
                      <option value="bge-large-zh-v1.5">bge-large-zh-v1.5 (通用行业最佳)</option>
                      <option value="text-embedding-3-small">text-embedding-3-small (兼顾吞吐效率)</option>
                      <option value="m3e-base">m3e-base (轻量自驾)</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2 text-xs">
                  <button type="button" onClick={() => setShowKBForm(false)} className="px-3 py-1.5 border rounded">取消</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold">立刻注册持久库</button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* 5.5 DATA RETRIEVAL (数据检索) */}
      {currentSubTab === 'data-retrieve' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-5">
          <div className="border-b pb-3.5">
            <h2 className="text-md font-bold text-slate-900">混合向量召回测试验证沙盒 (Hybrid Retrieval Playground)</h2>
            <p className="text-xs text-slate-500">模拟大语言模型发起精确意图或文档相似检索，计算在几毫秒内的相似分数及匹配分段。</p>
          </div>

          {/* Granular Filter selectors */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-slate-500">目标检索知识库</label>
              <select 
                value={searchTargetKB} 
                onChange={e => setSearchTargetKB(e.target.value)}
                className="w-full bg-slate-50 border rounded p-1.5 focus:ring-1 focus:ring-blue-500"
              >
                <option value="ALL">全部关联知识库</option>
                <option value="kb-1">电商售后政策</option>
                <option value="kb-2">财务差旅报销规定</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-slate-500">相似检索模式</label>
              <select className="w-full bg-slate-50 border rounded p-1.5 focus:ring-1 focus:ring-blue-500">
                <option value="hybrid">Dense Vector + BM25 混合搜索</option>
                <option value="vector">仅 Dense Dense 向量检索</option>
                <option value="bm25">纯文本词频词匹配模式</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-slate-500">检索结果数量 (Top K)</label>
              <select className="w-full bg-slate-50 border rounded p-1.5 focus:ring-1 focus:ring-blue-500">
                <option value="3">仅返回最高相似的 3 段</option>
                <option value="5">返回 5 组结果</option>
                <option value="10">展示前 10 批匹配分块</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 text-xs max-w-2xl">
            <input 
              id="vector-query-playground-input"
              type="text"
              placeholder="在这里输入测试问句，例如'若破损怎么退货'、'打车报销限制'..."
              value={vectorQuery}
              onChange={e => setVectorQuery(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button 
              onClick={runVectorSearch}
              className="px-4 py-2 bg-slate-900 hover:bg-black text-white font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" /> 混合搜索测试
            </button>
          </div>

          {/* Search results list with score gauges */}
          <div className="space-y-3 pt-2">
            {vectorResults.length === 0 ? (
              <span className="text-slate-400 italic text-xs block p-4 text-center border border-dashed rounded-xl bg-slate-50/50">
                在上方输入检索提问词，测试高吞吐混合召回
              </span>
            ) : (
              <div className="space-y-3">
                <div className="text-xs text-slate-400 px-1 font-mono flex justify-between items-center bg-slate-50 p-2 rounded">
                  <span>检索状态: 顺利完成</span>
                  <span>响应耗时: <strong className="text-blue-600 font-bold font-sans">{vectorResults[0].time} 毫秒</strong> (小于推荐限额100ms)</span>
                </div>
                {vectorResults.map((res, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-200/65 bg-slate-50/50 flex gap-4 text-xs font-mono">
                    <div className="p-2.5 bg-blue-50 rounded-xl text-blue-700 font-bold shrink-0 self-start text-center min-w-[64px]">
                      <div className="text-[9px] uppercase">召回度</div>
                      <div className="text-sm mt-0.5 font-bold text-slate-900">{(res.score * 100).toFixed(1)}%</div>
                    </div>
                    
                    <div className="space-y-1 flex-1">
                      <span className="text-xs font-bold font-sans text-slate-950 block">{res.docName}</span>
                      <p className="text-xs font-sans font-normal text-slate-600 leading-relaxed text-justify select-text">{res.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5.6 DATA SECURITY (数据安全) */}
      {currentSubTab === 'data-security' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div>
            <h2 className="text-md font-bold text-slate-900">数据脱敏与隐私防护安全墙 (PII Masking FireWall)</h2>
            <p className="text-xs text-slate-500">动态监控大模型向外部推理引擎上传的数据流。自动过滤识别身份证、手机和银行卡，规避核心租户涉密违规风险。</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Rule List */}
            <div className="lg:col-span-2 space-y-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">脱敏过滤规则列表</span>
              
              <div className="space-y-3">
                {securityRules.map(rule => (
                  <div key={rule.id} className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl flex items-center justify-between text-xs gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-blue-600" />
                        <span className="font-bold text-slate-900">{rule.name}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                          rule.level === '高' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                        }`}>阻碍等级: {rule.level}</span>
                      </div>
                      <div className="font-mono text-slate-500 text-[10px] break-all">正则模式: {rule.rule}</div>
                    </div>
                    
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-slate-400 text-[10px]">今日拦截: {rule.hits}</span>
                      <button 
                        onClick={() => {
                          setSecurityRules(prev => prev.map(r => r.id === rule.id ? { ...r, status: r.status === '已启用' ? '已停用' : '已启用' } : r));
                        }}
                        className={`px-2 py-1 rounded text-[10px] font-bold ${
                          rule.status === '已启用' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {rule.status}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom mask regex generator */}
            <div className="bg-slate-50 rounded-2xl border p-5 space-y-4 text-xs">
              <h3 className="font-bold text-slate-900 border-b pb-2">自定义安全脱敏规则加固</h3>
              
              <form onSubmit={handleAddNewSecurityRule} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-slate-600">脱敏规则说明名称</label>
                  <input 
                    type="text" 
                    required
                    placeholder="客户卡号正则过滤"
                    value={customRuleName}
                    onChange={e => setCustomRuleName(e.target.value)}
                    className="w-full bg-white border p-2 rounded"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-600">正则表达式匹配</label>
                  <input 
                    type="text" 
                    required
                    placeholder="^4[0-9]{12}(?:[0-9]{3})?$"
                    value={customRuleRule}
                    onChange={e => setCustomRuleRule(e.target.value)}
                    className="w-full bg-white font-mono border p-2 rounded"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-lg text-center shadow-xs transition-colors cursor-pointer"
                >
                  挂靠拦截策略
                </button>
              </form>

              <div className="p-3 bg-blue-50/40 rounded-xl text-[10px] text-slate-500 leading-normal border border-blue-100/50">
                <strong>AES安全锁:</strong> 当前底座全局数据库均执行物理落盘 AES-256 加密。任何由用户发起的数据集下载均会自动生成脱敏安全审计告警并在日志留档6个月。
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5.7 BACKUP & RESTORE (备份恢复) */}
      {currentSubTab === 'backup-restore' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-md font-bold text-slate-900">持久灾备及快照版本恢复</h2>
              <p className="text-xs text-slate-500">每天凌晨 04:00 发起自动算力语料备份。支持手动开启增量/全量快照恢复演练。</p>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => triggerInstantBackup('incremental')}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                备份当下增量
              </button>
              <button 
                onClick={() => triggerInstantBackup('full')}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                立刻发起全量冷备
              </button>
            </div>
          </div>

          {/* Backup Logs */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">备份文件节点列表</span>
            {backupLogs.map(log => (
              <div key={log.id} className="p-4 bg-slate-50 border rounded-xl flex items-center justify-between text-xs gap-4">
                <div className="space-y-1">
                  <div className="font-bold text-slate-900 font-mono flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-emerald-500" />
                    {log.name}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    运行时间: {log.time} &bull; 类别: {log.type} &bull; 大小: {log.size}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold font-mono">成功备份 (100%)</span>
                  <button 
                    onClick={() => {
                      const yes = window.confirm(`【恢复沙盘确认】您是否同意将当下整个知识底座全量还原至备份: ${log.name}？还原全过程大约需要 15s 微中断。`);
                      if(yes) {
                        alert('【恢复完成】已全量解压物理快照数据。主Milvus及Postgres数据库表已平滑恢复至上一备份点状态。');
                      }
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-750 font-bold border rounded shadow-3xs cursor-pointer"
                  >
                    还原此版本
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5.8 DATA STATISTICS (数据统计) */}
      {currentSubTab === 'data-stats' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div>
            <h2 className="text-md font-bold text-slate-900">多租户底盘数据吞吞情况及存储审计分析</h2>
            <p className="text-xs text-slate-500">可视化展现过去24小时各智能体及知识库节点读取向量和下载文件占用磁盘规格指标。</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-4 bg-slate-50 border rounded-2xl space-y-2">
              <span className="text-slate-400 text-xs block font-bold">持久化向量数据库配额</span>
              <div className="flex items-end justify-between font-mono">
                <span className="text-lg font-extrabold text-slate-900">1.43 GB / 10 GB</span>
                <span className="text-xs text-blue-600 font-bold">14.3% 已配置</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full" style={{ width: '14.3%' }} />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border rounded-2xl space-y-2">
              <span className="text-slate-400 text-xs block font-bold">今日累计数据增长量</span>
              <span className="text-lg font-mono font-extrabold text-slate-900 block pt-1">+ 244.5 M</span>
              <span className="text-[10px] text-slate-400 block leading-tight">来自于客服微调集.json 批量清洗导入增加</span>
            </div>

            <div className="p-4 bg-slate-50 border rounded-2xl space-y-2">
              <span className="text-slate-400 text-xs block font-bold">安全红线隔离违规事件</span>
              <span className="text-lg font-mono font-extrabold text-slate-900 block pt-1 text-emerald-600">0 次</span>
              <span className="text-[10px] text-emerald-600 block leading-tight">安全盾运作良好，全天无涉密数据向公网扩散情况</span>
            </div>
          </div>

          {/* Table representing most high usage datasets catalog */}
          <div className="space-y-2 border-t pt-4">
            <span className="text-xs font-bold text-slate-900 block">高频查询数据集排行 (Top Active Usage)</span>
            <div className="overflow-x-auto border border-slate-100 rounded-xl text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-55 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="p-3">关联表层名称</th>
                    <th className="p-3">调用消耗QPS占比</th>
                    <th className="p-3 text-right">总下载/审计拦截次数</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-750">
                  {[
                    { name: 'eCommerce_Refund_SFT_Dialog_10K.json', percent: '64%', downloads: '1,420 次' },
                    { name: '电商售后与商品退换政策手册知识库', percent: '28%', downloads: '5,021 次（RAG命中）' },
                    { name: '财务差旅补充限额_v2.md', percent: '8%', downloads: '891 次' }
                  ].map((stat, i) => (
                    <tr key={stat.name} className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-slate-900 font-mono">{stat.name}</td>
                      <td className="p-3 font-mono">{stat.percent}</td>
                      <td className="p-3 text-right font-mono text-slate-600">{stat.downloads}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
