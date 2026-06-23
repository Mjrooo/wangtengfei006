export interface SubMenuItem {
  id: string;
  name: string;
  path: string;
}

export interface MenuItem {
  id: string;
  name: string;
  icon: string;
  children: SubMenuItem[];
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  model: string;
  status: 'Online' | 'Draft' | 'Offline';
  qps: number;
  avgLatency: number;
  tokenCount: number;
  successRate: number;
  version: string;
  updatedAt: string;
}

export interface Model {
  id: string;
  name: string;
  provider: string;
  type: 'LLM' | 'Embedding' | 'Rerank';
  status: 'Deployed' | 'Training' | 'Offline';
  latency: number;
  tokensPerSec: number;
  costPerMillion: number;
}

export interface Dataset {
  id: string;
  name: string;
  type: 'SFT' | 'RLHF' | 'Pretrain';
  size: string;
  recordCount: number;
  status: 'Ready' | 'Preprocessing' | 'Annotation';
  updatedAt: string;
}

export interface KnowledgeBase {
  id: string;
  name: string;
  embeddingModel: string;
  chunkCount: number;
  fileCount: number;
  size: string;
  status: 'Indexed' | 'Syncing' | 'Error';
}

export interface TodoItem {
  id: string;
  title: string;
  category: string;
  creator: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Approved' | 'Rejected' | 'Done';
  createdAt: string;
  deadline?: string;
}

export interface SystemMessage {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'error' | 'success';
  time: string;
  read: boolean;
}

export interface ProjectWorkspace {
  id: string;
  name: string;
  agentsCount: number;
  membersCount: number;
  quotaUsed: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Developer' | 'Evaluator' | 'Viewer';
  status: 'Active' | 'Invited';
}
