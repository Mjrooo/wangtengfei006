import React, { useState } from 'react';
import { 
  Users, 
  Settings, 
  Shield, 
  Lock, 
  Database, 
  Activity, 
  CheckCircle, 
  SlidersHorizontal,
  ChevronRight,
  Info,
  Plus,
  Trash2,
  FolderTree,
  Scale,
  Bell,
  HardDrive,
  Eye,
  Settings2,
  Download,
  AlertTriangle,
  Upload,
  UserCheck,
  RefreshCw,
  Search,
  Building2,
  LockKeyhole
} from 'lucide-react';

interface SystemManageProps {
  currentSubTab: string;
}

// Data models for Section 8
interface UserItem {
  id: string;
  account: string;
  name: string;
  phone: string;
  email: string;
  department: string;
  team: string;
  role: string;
  status: '正常激活' | '禁用锁定';
  lastLogin: string;
}

const INITIAL_USERS: UserItem[] = [
  { id: 'usr-1', account: 'admin_root', name: '系统最高管理员', phone: '13888888888', email: 'admin@agent.dev', department: '研发总部', team: '系统治理组', role: '系统最高管理员', status: '正常激活', lastLogin: '10分钟前' },
  { id: 'usr-2', account: 'developer_qiang', name: '张强', phone: '13911112222', email: 'qiang.zhang@company.com', department: '零售事业部', team: '客服技术一组', role: '算法开发者', status: '正常激活', lastLogin: '3小时前' },
  { id: 'usr-3', account: 'tester_ying', name: '赵颖', phone: '13566667777', email: 'ying.zhao@company.com', department: '零售事业部', team: '客服技术二组', role: '测试开发者', status: '正常激活', lastLogin: '昨天 15:40' },
  { id: 'usr-4', account: 'ex_staff_li', name: '李强强 (已禁用)', phone: '13100001111', email: 'ex_li@company.com', department: '大数据组', team: '法务风控组', role: '访客', status: '禁用锁定', lastLogin: '2026-05-18' }
];

export function SystemManage({ currentSubTab }: SystemManageProps) {
  // 8.1 Users list state
  const [users, setUsers] = useState<UserItem[]>(INITIAL_USERS);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    account: '',
    name: '',
    phone: '',
    email: '',
    department: '零售事业部',
    team: '客服技术一组',
    role: '算法开发者'
  });

  // 8.3 RBAC Permission check matrix
  const [roleMatrix, setRoleMatrix] = useState<Record<string, Record<string, boolean>>>({
    '系统最高管理员': { 'menu_see': true, 'agent_canvas': true, 'prompt_push': true, 'model_train': true, 'quota_alloc': true, 'audit_report': true },
    '普通开发者': { 'menu_see': true, 'agent_canvas': true, 'prompt_push': true, 'model_train': false, 'quota_alloc': false, 'audit_report': false },
    '测试开发者': { 'menu_see': true, 'agent_canvas': false, 'prompt_push': false, 'model_train': false, 'quota_alloc': false, 'audit_report': false },
    '普通使用人员': { 'menu_see': true, 'agent_canvas': false, 'prompt_push': false, 'model_train': false, 'quota_alloc': false, 'audit_report': false },
    '审计员': { 'menu_see': true, 'agent_canvas': false, 'prompt_push': false, 'model_train': false, 'quota_alloc': false, 'audit_report': true }
  });

  // 8.5 System default safety rules
  const [safetyParams, setSafetyParams] = useState({
    maxFailedAttempts: 3,
    accountLockoutMin: 15,
    inactivityTimeoutMin: 30,
    passwordValidityMonth: 6,
    maxFileSizeMb: 15,
    allowedFormats: 'PDF, TXT, MD, DOCX, CSV, JSON',
    auditLogRetentionMonth: 6
  });

  // 8.6 IP lists and encryption
  const [ipWhitelist, setIpWhitelist] = useState('211.201.32.0/24, 10.120.0.0/16');
  const [rateLimitQps, setRateLimitQps] = useState(100);

  // 8.7 Messages config Templates
  const [messageTemplates, setMessageTemplates] = useState([
    { id: 'tpl-1', name: '登录双因子动态验证码', channel: '短信', text: '【AgentOS】您的本次动态登校验验证码为: ${code}。请在 5 分钟内填写。安全警告：泄露致密引发代码劫持！', status: '正常' },
    { id: 'tpl-2', name: 'P0 物理节点过载告警模板', channel: '邮件/飞书机器人', text: '故障告警提醒：检测到节点 ${source} 的运行过载达 ${threshold}。阻断应急预案已自动启用。', status: '正常' },
    { id: 'tpl-3', name: '任务临期二次催办催促', channel: '邮件', text: '协同更迭计划通知：您负责的协同更载任务 「${title}」 即将到期，请尽快完成评审双审。', status: '正常' }
  ]);

  // 8.8 Storage computation pools list
  const [storagePools, setStoragePools] = useState([
    { id: 'pool-hot', name: '微调高通量热语料存储池', type: '高性能 NVMe SFT 极速盘', size: '1.43 GB / 10 GB', speed: '秒级 IOPS' },
    { id: 'pool-cold', name: '异地历史灾备冷仓持久桶', type: 'MinIO 对象异地存储仓', size: '142.5 GB / 500 GB', speed: '备份同步延迟' }
  ]);

  // Handler functions
  const handleTogglePermission = (role: string, permKey: string) => {
    setRoleMatrix(prev => ({
      ...prev,
      [role]: { ...prev[role], [permKey]: !prev[role][permKey] }
    }));
  };

  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.account.trim() || !newUserForm.name.trim()) return;
    const nu: UserItem = {
      id: `usr-${users.length + 1}`,
      account: newUserForm.account,
      name: newUserForm.name,
      phone: newUserForm.phone,
      email: newUserForm.email,
      department: newUserForm.department,
      team: newUserForm.team,
      role: newUserForm.role,
      status: '正常激活',
      lastLogin: '尚未登陆过'
    };
    setUsers(prev => [nu, ...prev]);
    setShowCreateUserModal(false);
    setNewUserForm({ account: '', name: '', phone: '', email: '', department: '零售事业部', team: '客服技术一组', role: '算法开发者' });
    alert('【成功注册】新用户已被成功同步并初始化密码！密码重设链已发至对应邮箱。');
  };

  const forceDisconnectUser = (account: string) => {
    alert(`【物理阻断】已强制切断用户 [${account}] 的所有在线 SSH 与 API Token 会话，并冻结其低代码代码写入锁定。`);
  };

  return (
    <div className="space-y-6">
      
      {/* 8.1 USER MANAGEMENT (用户管理) */}
      {currentSubTab === 'user-manage' && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-md font-bold text-slate-900">企业组织成员与开发账号治理中枢</h2>
              <p className="text-xs text-slate-500">审订、建立开发者与外部打标专员的安全密码及入网IP限制，支持下发强制断网阻断操作。</p>
            </div>
            
            <button 
              id="btn-create-user"
              onClick={() => setShowCreateUserModal(true)}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 注册外部组织新成员
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-150 rounded-xl text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-550 font-semibold font-sans">
                  <th className="p-3">姓名 / 账户名</th>
                  <th className="p-3">企业工号 / 组织结构</th>
                  <th className="p-3">联系方式 (手机/邮箱)</th>
                  <th className="p-3">物理职责角色</th>
                  <th className="p-3">上次活动连接</th>
                  <th className="p-3">激活状态</th>
                  <th className="p-3 text-right">安全断阻</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-705 font-mono">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3">
                      <div>
                        <div className="font-bold text-slate-900 font-sans">{u.name}</div>
                        <div className="text-[10px] text-slate-400">@{u.account}</div>
                      </div>
                    </td>
                    <td className="p-3 font-sans text-slate-550">
                      <div>{u.department}</div>
                      <div className="text-[10px] text-slate-400">{u.team}</div>
                    </td>
                    <td className="p-3">
                      <div>{u.phone}</div>
                      <div className="text-[10px] text-slate-400">{u.email}</div>
                    </td>
                    <td className="p-3">
                      <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded text-[9px] font-bold font-sans">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-slate-450 text-[10px]">{u.lastLogin}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-sans ${
                        u.status === '正常激活' ? 'bg-emerald-50 text-emerald-600 border border-emerald-150' : 'bg-red-50 text-red-600 border border-red-150'
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {u.status === '正常激活' && (
                        <button 
                          onClick={() => forceDisconnectUser(u.account)}
                          className="px-2 py-1 text-red-500 hover:text-red-700 hover:bg-red-50 border border-transparent rounded text-[10px] font-semibold font-sans transition-colors cursor-pointer"
                        >
                          注销/下线
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {showCreateUserModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
              <form onSubmit={handleCreateUserSubmit} className="bg-white rounded-2xl p-6 border w-full max-w-md space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-sm font-bold text-slate-900">注册新企业开发账号</h3>
                  <button type="button" onClick={() => setShowCreateUserModal(false)} className="text-slate-400">&times;</button>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-slate-600 block">新账号用户名</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. m_ying"
                        value={newUserForm.account}
                        onChange={e => setNewUserForm(prev => ({ ...prev, account: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-600 block">真实姓名</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. 王梦莹"
                        value={newUserForm.name}
                        onChange={e => setNewUserForm(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-slate-600 block">中国手机号码</label>
                      <input 
                        type="text" 
                        placeholder="138xxxxxxxx"
                        value={newUserForm.phone}
                        onChange={e => setNewUserForm(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-600 block">企业邮箱地址</label>
                      <input 
                        type="email" 
                        required
                        placeholder="ying@company.com"
                        value={newUserForm.email}
                        onChange={e => setNewUserForm(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full bg-slate-50 border p-2 rounded"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-600 block">分配物理职责岗位角色</label>
                    <select 
                      value={newUserForm.role}
                      onChange={e => setNewUserForm(prev => ({ ...prev, role: e.target.value }))}
                      className="w-full bg-slate-50 border p-2 rounded font-bold"
                    >
                      <option value="算法本台开发者">算法开发者 (可开模型微调)</option>
                      <option value="二级测试者">测试开发者 (对抗红蓝打标)</option>
                      <option value="审计员">审计员 (专管全链流水行为)</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1 text-xs font-semibold">
                  <button type="button" onClick={() => setShowCreateUserModal(false)} className="px-3 py-1.5 border rounded">取消</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold">立刻租载绑定</button>
                </div>
              </form>
            </div>
          )}

        </div>
      )}

      {/* 8.2 ORG STRUCTURE (组织机构) */}
      {currentSubTab === 'org-structure' && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-5">
          <div>
            <h2 className="text-md font-bold text-slate-900">企业组织机构部门目录层级可视化</h2>
            <p className="text-xs text-slate-500">直观反应大模型安全准入和算力划分所归纳的事业部和子科室。</p>
          </div>

          <div className="p-5 border bg-slate-50/50 rounded-2xl text-xs leading-loose space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-900 text-sm">
              <Building2 className="w-4 h-4 text-blue-600" /> 集团研发中心总部 (AgentOS Core HQ)
            </div>
            <div className="ml-6 pl-4 border-l-2 border-slate-200 space-y-1 text-slate-650">
              <div>├─ 电商零售事业群 (北京分舵)</div>
              <div className="ml-4 pl-4 border-l border-dashed text-slate-500">
                <div>├─ 客户声音与售后支持技术组 (核心智能体微调主力)</div>
                <div>└─ 供应链履约风合规核算小组</div>
              </div>
              <div>├─ 基础 AI 研究能力中心 (上海人工智能研究院)</div>
              <div>└─ 协同运行安全与审计质控室 (审计数据合规归口)</div>
            </div>
          </div>
        </div>
      )}

      {/* 8.3 ROLE PERMISSIONS (角色权限 RBAC Checklist Matrix) */}
      {currentSubTab === 'role-permissions' && (
        <div className="bg-white rounded-xl border p-6 space-y-5">
          <div>
            <h2 className="text-md font-bold text-slate-900">RBAC 角色权限极细粒度准入矩阵</h2>
            <p className="text-xs text-slate-500">在此统一分配最高管理员、算法专家和外包打标专员是否能看侧栏、能改画布或提报模型训练。</p>
          </div>

          <div className="overflow-x-auto border rounded-xl text-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold font-sans">
                  <th className="p-3">系统身份角色</th>
                  <th className="p-3 text-center text-[11px]">查看侧栏 (menu_see)</th>
                  <th className="p-3 text-center text-[11px]">流程画笔配置 (agent_canvas)</th>
                  <th className="p-3 text-center text-[11px]">低代码提示词部署 (prompt_push)</th>
                  <th className="p-3 text-center text-[11px]">发起1.5模型微调 (model_train)</th>
                  <th className="p-3 text-center text-[11px]">物理配额清收 (quota_alloc)</th>
                  <th className="p-3 text-center text-[11px]">行为审计监管 (audit_report)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {Object.keys(roleMatrix).map(role => (
                  <tr key={role} className="hover:bg-slate-50/50">
                    <td className="p-3 font-bold text-slate-950">{role}</td>
                    {['menu_see', 'agent_canvas', 'prompt_push', 'model_train', 'quota_alloc', 'audit_report'].map(perm => (
                      <td key={perm} className="p-3 text-center">
                        <input 
                          type="checkbox"
                          checked={roleMatrix[role][perm]}
                          onChange={() => handleTogglePermission(role, perm)}
                          className="w-4 h-4 text-blue-600 accent-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3 bg-blue-50/40 rounded-xl border border-blue-105 text-[11px] text-slate-500 leading-normal flex items-start gap-1.5">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>提示：更改上面的决策矩阵后将自动触发全站 SpringSecurity OAuth 会话缓存即时刷新，任何越权调用将立刻引发物理拦截阻断。</span>
          </div>
        </div>
      )}

      {/* 8.4 MENU PERMISSIONS (菜单与资原权限) */}
      {currentSubTab === 'menu-permissions' && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-5">
          <div>
            <h2 className="text-md font-bold text-slate-900">侧栏菜单二级目录显示权 (ACL List)</h2>
            <p className="text-xs text-slate-500">管理员配置特定业务小组能显示或屏蔽的二级组件模块按钮。</p>
          </div>

          <div className="p-4 bg-slate-50/50 rounded-2xl border text-xs text-slate-600 space-y-3 max-w-sm">
            <span className="font-bold text-slate-800 block">左边一级目录可见性一击阻断</span>
            <div className="flex justify-between items-center">
              <span>隐藏“模型优化”二级小模块给外包标定工</span>
              <input type="checkbox" defaultChecked className="accent-blue-600 whitespace-nowrap cursor-pointer" />
            </div>
            <div className="flex justify-between items-center">
              <span>隐藏“监控运维”NOC中台给日常测试人</span>
              <input type="checkbox" className="accent-blue-600 whitespace-nowrap cursor-pointer" />
            </div>
          </div>
        </div>
      )}

      {/* 8.5 SYSTEM PARAMETERS (系统参数) */}
      {currentSubTab === 'system-params' && (
        <div className="bg-white rounded-xl border p-6 space-y-5">
          <div>
            <h2 className="text-md font-bold text-slate-900">底端全局系统登录安全防护及超时阻断参数</h2>
            <p className="text-xs text-slate-500">根据集团安全条例强制限制：连续3次输入错误锁定15分钟，长时间无操作自动登出，高危审计流水强制备存留档。</p>
          </div>

          <div className="bg-slate-50/50 p-5 rounded-2xl border text-xs space-y-4 max-w-2xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-500">连续密码输入失败锁定 (连续次数)</label>
                <input 
                  type="number" 
                  value={safetyParams.maxFailedAttempts}
                  onChange={e => setSafetyParams(prev => ({ ...prev, maxFailedAttempts: parseInt(e.target.value) || 3 }))}
                  className="bg-white border p-1 rounded w-full font-mono font-bold text-slate-800" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-500">锁定限制恢复时长 (分钟)</label>
                <input 
                  type="number" 
                  value={safetyParams.accountLockoutMin}
                  onChange={e => setSafetyParams(prev => ({ ...prev, accountLockoutMin: parseInt(e.target.value) || 15 }))}
                  className="bg-white border p-1 rounded w-full font-mono font-bold text-slate-800" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-500">无操作物理自动强制退网时长 (分钟)</label>
                <input 
                  type="number" 
                  value={safetyParams.inactivityTimeoutMin}
                  onChange={e => setSafetyParams(prev => ({ ...prev, inactivityTimeoutMin: parseInt(e.target.value) || 30 }))}
                  className="bg-white border p-1 rounded w-full font-mono font-bold text-slate-800" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-500">高危审计行为流水备存限期 (月份)</label>
                <input 
                  type="number" 
                  value={safetyParams.auditLogRetentionMonth}
                  onChange={e => setSafetyParams(prev => ({ ...prev, auditLogRetentionMonth: parseInt(e.target.value) || 6 }))}
                  className="bg-white border p-1 rounded w-full font-mono font-bold text-slate-800 animate-pulse" 
                />
              </div>
            </div>

            <button 
              onClick={() => {
                alert(`【成功应用安全策略】已设密保定：连续 ${safetyParams.maxFailedAttempts} 次密码输入错误锁定 ${safetyParams.accountLockoutMin} 分钟；并且登录后无摩擦 ${safetyParams.inactivityTimeoutMin} 分钟未操作将自动强踢下线！`);
              }}
              className="px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-lg font-bold"
            >
              应用持久化系统设定
            </button>
          </div>
        </div>
      )}

      {/* 8.6 SECURITY POLICIES (安全策略) */}
      {currentSubTab === 'security-policies' && (
        <div className="bg-white rounded-xl border p-6 space-y-5">
          <div>
            <h2 className="text-md font-bold text-slate-900">企业级 API IP 加白拦截及抗爆刷限制</h2>
            <p className="text-xs text-slate-500">限制外部发起LLM请求的来源公网IP。任何在短时间内过载频繁的暴力攻击将启动全网平补隔离防护。</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs max-w-xl">
            <div className="p-4 bg-slate-50 border rounded-xl space-y-2">
              <label className="font-bold text-slate-800">安全合规 IP 白名单网段 (CIDR格式)</label>
              <textarea 
                value={ipWhitelist}
                onChange={e => setIpWhitelist(e.target.value)}
                className="w-full bg-white font-mono text-slate-705 p-2 rounded h-20 h-20 text-[11px] focus:outline-blue-500"
              />
            </div>

            <div className="p-4 bg-slate-50 border rounded-xl space-y-2">
              <label className="font-bold text-slate-800">全租户API防暴力刷频限流 (QPS)</label>
              <input 
                type="number"
                value={rateLimitQps}
                onChange={e => setRateLimitQps(parseInt(e.target.value) || 100)}
                className="w-full bg-white font-mono font-bold text-slate-800 p-2 rounded"
              />
              <span className="text-[10px] text-slate-400 block pt-1">超过此QPS吞吐，防刷门阀会自动阻绝外部查询。</span>
            </div>
          </div>
        </div>
      )}

      {/* 8.7 MESSAGES CONFIG (消息配置信箱) */}
      {currentSubTab === 'message-config' && (
        <div className="bg-white rounded-xl border p-6 space-y-5">
          <div>
            <h2 className="text-md font-bold text-slate-900">多路渠道 IM 警讯和短信渠道模板</h2>
            <p className="text-xs text-slate-500">配置登录二步密验、告警中心的飞书、钉钉推送信使模板。</p>
          </div>

          <div className="space-y-3.5">
            {messageTemplates.map(tpl => (
              <div key={tpl.id} className="p-4 bg-slate-50 border rounded-2xl text-xs flex justify-between items-start gap-4">
                <div className="space-y-1">
                  <span className="font-bold text-slate-900 block">{tpl.name}</span>
                  <div className="text-[10px] text-slate-400 font-mono">通道媒介: {tpl.channel}</div>
                  <p className="text-[11px] font-mono text-slate-600 bg-white p-2 rounded mt-1.5 border leading-normal break-all">{tpl.text}</p>
                </div>
                <button 
                  onClick={() => alert(`【SMTP测试】已向对应网段派发测试握手包（200 OK）。`)}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 border text-slate-800 rounded font-semibold text-[10px]"
                >
                  测试通道
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8.8 STORAGE & COMPUTE INFRA (存储与算力配置) */}
      {currentSubTab === 'storage-compute' && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-5">
          <div>
            <h2 className="text-md font-bold text-slate-900">多租户存储桶及GPU高性能独占卡槽划分</h2>
            <p className="text-xs text-slate-500">把实体硬盘、异地持久冷库割分给不同部门小组，规避超载干扰。</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            {storagePools.map(pool => (
              <div key={pool.id} className="p-4 border bg-slate-50/40 rounded-xl space-y-2">
                <span className="font-bold text-slate-900 font-sans block">{pool.name}</span>
                <div className="text-slate-400 text-[10px]">类别: <strong className="text-slate-700 font-sans">{pool.type}</strong></div>
                <div className="text-slate-400 text-[10px]">配额: <strong className="text-blue-600 font-sans">{pool.size} 已割出</strong></div>
                <div className="text-slate-400 text-[10px]">读写规格: {pool.speed}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8.9 SYSTEM AUDIT (系统审计行为) */}
      {currentSubTab === 'audit-logs' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5 font-sans">
          <div className="flex justify-between items-center border-b pb-3.5">
            <div>
              <h2 className="text-md font-bold text-slate-900">组织重要审计行为 timeline 日志</h2>
              <p className="text-xs text-slate-505">安全质控室用来审核任何向模型、低代码提示词下发了具有泄漏风险的操作行为监控流水。</p>
            </div>
            
            <button 
              onClick={() => alert('【审计报告】成功提取最近24小时合规行为报表.xlsx 下载中。')}
              className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-bold"
            >
              导出合规审计PDF报告
            </button>
          </div>

          <div className="space-y-4 border-l pl-4 border-slate-200 text-xs font-mono">
            {[
              { operator: 'strive901211@gmail.com', desc: '向外部 K8s 的 CPU 容器发送了强制优雅重启阻断指令，一击恢复。', time: '2026-06-22 19:12' },
              { operator: 'qiang.zhang@company.com', desc: '对电商微调大集合 eCommerce_SFT 执行了重复值剔除清洗(共去重 284 条)。', time: '2026-06-22 11:24' }
            ].map((aud, idx) => (
              <div key={idx} className="relative leading-relaxed">
                <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-slate-400 border border-white" />
                <span className="font-bold text-slate-900 block font-sans">{aud.operator}</span>
                <span className="text-slate-500 font-sans text-[11px] block mt-0.5">{aud.desc}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{aud.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8.10 SYSTEM UPGRADE (系统升级) */}
      {currentSubTab === 'system-upgrade' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div>
            <h2 className="text-md font-bold text-slate-900">AgentOS 本端宿有版本热升级</h2>
            <p className="text-xs text-slate-500">平滑检查、热插拔升级侧屏、低代码流程画布等，全流程附带一击紧急回退撤销功能。</p>
          </div>

          <div className="p-5 bg-slate-50 border p-4.5 rounded-2xl max-w-sm text-xs space-y-3 font-mono">
            <div>当前运行二进制包版本: <strong className="text-blue-700 font-sans">v1.4.0 (企业稳定精装版)</strong></div>
            <div className="text-slate-400">检测到最新云升级流: <span className="text-emerald-600 font-bold">v1.4.1-patch (一击平移冷卡，排障延迟)</span></div>
            
            <div className="pt-2 border-t flex gap-2">
              <button 
                onClick={() => alert('【版本一击回滚】完成。已将 AgentOS 逻辑版本降轨还原至稳定版 v1.3.9。')}
                className="px-3 py-1.5 bg-white border font-bold font-sans rounded"
              >
                紧急回退版本
              </button>
              <button 
                onClick={() => alert('【热升级流启动】正在拉取 K8s 升级补丁组件，并在 5s 内自动重启逻辑。')}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold font-sans rounded shadow-3xs cursor-pointer"
              >
                立刻热平滑热重载
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
