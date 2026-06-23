import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Cpu, 
  Layers, 
  Database, 
  HardDrive, 
  Users, 
  Activity, 
  Settings,
  ChevronDown,
  ChevronRight,
  Search,
  Menu,
  X,
  Sparkles,
  Command
} from 'lucide-react';
import { MenuItem, SubMenuItem } from '../types';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tabId: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'workbench',
    name: '工作台',
    icon: 'LayoutDashboard',
    children: [
      { id: 'overview', name: '系统首页', path: 'workbench/overview' },
      { id: 'todo', name: '我的待办', path: 'workbench/todo' },
      { id: 'messages', name: '消息中心', path: 'workbench/messages' },
    ]
  },
  {
    id: 'agent-dev',
    name: '智能体开发',
    icon: 'Cpu',
    children: [
      { id: 'new-agent', name: '新建智能体', path: 'agent-dev/new' },
      { id: 'templates', name: '模板中心', path: 'agent-dev/templates' },
      { id: 'low-code', name: '低代码开发', path: 'agent-dev/low-code' },
      { id: 'prompt-manage', name: 'Prompt管理', path: 'agent-dev/prompt' },
      { id: 'workflow-orchestrate', name: '流程编排', path: 'agent-dev/workflow' },
      { id: 'code-dev', name: '代码开发', path: 'agent-dev/code' },
      { id: 'test-debug', name: '测试调试', path: 'agent-dev/test' },
    ]
  },
  {
    id: 'agent-manage',
    name: '智能体管理',
    icon: 'Layers',
    children: [
      { id: 'agent-list', name: '智能体列表', path: 'agent-manage/list' },
      { id: 'batch-create', name: '批量创建', path: 'agent-manage/batch' },
      { id: 'deploy-publish', name: '发布部署', path: 'agent-manage/deploy' },
      { id: 'versions', name: '版本管理', path: 'agent-manage/versions' },
      { id: 'analytics', name: '运行分析', path: 'agent-manage/analytics' },
      { id: 'offline-archive', name: '下线归档', path: 'agent-manage/archive' },
    ]
  },
  {
    id: 'model-manage',
    name: '模型管理',
    icon: 'Database', // In place of Brain
    children: [
      { id: 'model-list', name: '模型列表', path: 'model-manage/list' },
      { id: 'model-import', name: '模型导入', path: 'model-manage/import' },
      { id: 'model-train', name: '模型训练', path: 'model-manage/train' },
      { id: 'model-optimize', name: '模型优化', path: 'model-manage/optimize' },
      { id: 'model-deploy', name: '模型部署', path: 'model-manage/deploy' },
      { id: 'model-evaluate', name: '模型评估', path: 'model-manage/evaluate' },
      { id: 'compute-pool', name: '推理算力池', path: 'model-manage/compute' },
    ]
  },
  {
    id: 'data-manage',
    name: '数据管理',
    icon: 'HardDrive',
    children: [
      { id: 'data-catalog', name: '数据资源目录', path: 'data-manage/catalog' },
      { id: 'datasets', name: '数据集管理', path: 'data-manage/datasets' },
      { id: 'annotation', name: '数据标注', path: 'data-manage/annotation' },
      { id: 'knowledge-bases', name: '知识库管理', path: 'data-manage/knowledge' },
      { id: 'data-retrieve', name: '数据检索', path: 'data-manage/retrieve' },
      { id: 'data-security', name: '数据安全', path: 'data-manage/security' },
      { id: 'backup-restore', name: '备份恢复', path: 'data-manage/backup' },
      { id: 'data-stats', name: '数据统计', path: 'data-manage/stats' },
    ]
  },
  {
    id: 'collab-dev',
    name: '协同开发',
    icon: 'Users',
    children: [
      { id: 'team', name: '团队管理', path: 'collab-dev/team' },
      { id: 'workspace-projects', name: '项目空间', path: 'collab-dev/workspaces' },
      { id: 'tasks', name: '任务管理', path: 'collab-dev/tasks' },
      { id: 'shared-assets', name: '共享资源库', path: 'collab-dev/assets' },
      { id: 'live-collab', name: '在线协同', path: 'collab-dev/live' },
      { id: 'collab-activity', name: '协同动态', path: 'collab-dev/activity' },
    ]
  },
  {
    id: 'monitor-ops',
    name: '监控运维',
    icon: 'Activity',
    children: [
      { id: 'monitor-overview', name: '监控总览', path: 'monitor-ops/overview' },
      { id: 'monitor-agents', name: '智能体监控', path: 'monitor-ops/agents' },
      { id: 'monitor-cluster', name: '集群监控', path: 'monitor-ops/cluster' },
      { id: 'alert-center', name: '告警中心', path: 'monitor-ops/alerts' },
      { id: 'alert-strategy', name: '告警策略', path: 'monitor-ops/strategies' },
      { id: 'logs', name: '日志中心', path: 'monitor-ops/logs' },
      { id: 'ops-tasks', name: '运维任务', path: 'monitor-ops/tasks' },
      { id: 'performance-tune', name: '性能优化', path: 'monitor-ops/tune' },
    ]
  },
  {
    id: 'system-manage',
    name: '系统管理',
    icon: 'Settings',
    children: [
      { id: 'user-manage', name: '用户管理', path: 'system-manage/users' },
      { id: 'org-structure', name: '组织机构', path: 'system-manage/org' },
      { id: 'role-permissions', name: '角色权限', path: 'system-manage/roles' },
      { id: 'menu-permissions', name: '菜单与资源权限', path: 'system-manage/menu' },
      { id: 'system-params', name: '系统参数', path: 'system-manage/params' },
      { id: 'security-policies', name: '安全策略', path: 'system-manage/security' },
      { id: 'message-config', name: '消息配置', path: 'system-manage/messages' },
      { id: 'storage-compute', name: '存储与算力配置', path: 'system-manage/infrastructure' },
      { id: 'audit-logs', name: '系统审计', path: 'system-manage/audits' },
      { id: 'system-upgrade', name: '系统升级', path: 'system-manage/upgrade' },
    ]
  }
];

export function Sidebar({ currentTab, onSelectTab, collapsed, setCollapsed }: SidebarProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    workbench: true,
    'agent-dev': false,
    'agent-manage': false,
    'model-manage': false,
    'data-manage': false,
    'collab-dev': false,
    'monitor-ops': false,
    'system-manage': false,
  });

  const toggleSection = (id: string) => {
    if (collapsed) {
      setCollapsed(false);
      setExpandedSections(prev => ({ ...prev, [id]: true }));
    } else {
      setExpandedSections(prev => ({
        ...prev,
        [id]: !prev[id]
      }));
    }
  };

  // Icon mapper
  const renderIcon = (iconName: string, className: string = "w-5 h-5") => {
    switch (iconName) {
      case 'LayoutDashboard': return <LayoutDashboard className={className} />;
      case 'Cpu': return <Cpu className={className} />;
      case 'Layers': return <Layers className={className} />;
      case 'Database': return <Database className={className} />;
      case 'HardDrive': return <HardDrive className={className} />;
      case 'Users': return <Users className={className} />;
      case 'Activity': return <Activity className={className} />;
      case 'Settings': return <Settings className={className} />;
      default: return <Command className={className} />;
    }
  };

  // Filter menu based on search term
  const filteredMenuItems = useMemo(() => {
    if (!searchTerm.trim()) return MENU_ITEMS;
    
    return MENU_ITEMS.map(item => {
      const matchParent = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const filteredChildren = item.children.filter(child => 
        child.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      if (matchParent || filteredChildren.length > 0) {
        return {
          ...item,
          children: filteredChildren.length > 0 ? filteredChildren : item.children
        };
      }
      return null;
    }).filter(Boolean) as MenuItem[];
  }, [searchTerm]);

  // Open expanded section if search hits inside
  React.useEffect(() => {
    if (searchTerm.trim()) {
      const activeSections: Record<string, boolean> = {};
      filteredMenuItems.forEach(item => {
        activeSections[item.id] = true;
      });
      setExpandedSections(prev => ({ ...prev, ...activeSections }));
    }
  }, [searchTerm, filteredMenuItems]);

  return (
    <aside 
      id="main-sidebar"
      className={`h-screen bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-14 flex items-center justify-between px-6 border-b border-slate-800 shrink-0 select-none bg-slate-900">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold shrink-0">
            A
          </div>
          {!collapsed && (
            <span className="text-slate-100 font-semibold tracking-tight text-sm whitespace-nowrap">
              AgentOS 智能平台
            </span>
          )}
        </div>
        <button 
          id="sidebar-toggle-btn"
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronRight className="w-4 h-4 rotate-180 transition-transform duration-300" />}
        </button>
      </div>

      {/* Search Bar */}
      {!collapsed && (
        <div className="p-3 border-b border-slate-800 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-2.5 top-2.5" />
            <input 
              id="sidebar-search-input"
              type="text"
              placeholder="搜索功能目录..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            {searchTerm && (
              <button 
                id="sidebar-search-clear"
                onClick={() => setSearchTerm('')} 
                className="absolute right-2 top-2.5 p-0.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Nav Menu Items */}
      <div className="flex-1 overflow-y-auto py-3 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
        {filteredMenuItems.map((item) => {
          const isSectionOpen = expandedSections[item.id];
          const hasActiveChild = item.children.some(child => child.id === currentTab);
          
          return (
            <div key={item.id} className="px-2">
              <button
                id={`sidebar-parent-${item.id}`}
                onClick={() => toggleSection(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
                  hasActiveChild ? 'text-slate-100 bg-blue-600/20 rounded-md border-l-4 border-blue-500 font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
                title={collapsed ? item.name : undefined}
              >
                <div className="flex items-center gap-3">
                  {renderIcon(item.icon, `w-4 h-4 ${hasActiveChild ? 'text-blue-400' : 'text-slate-400'}`)}
                  {!collapsed && <span className="font-medium text-sm">{item.name}</span>}
                </div>
                {!collapsed && (
                  <div>
                    {isSectionOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    )}
                  </div>
                )}
              </button>

              {/* Children */}
              {!collapsed && isSectionOpen && (
                <div className="mt-1 ml-6 pl-1 space-y-1">
                  {item.children.map((child) => {
                    const isChildActive = child.id === currentTab;
                    return (
                      <button
                        key={child.id}
                        id={`sidebar-child-${child.id}`}
                        onClick={() => onSelectTab(child.id)}
                        className={`w-full text-left px-3 py-1.5 text-xs transition-colors block ${
                          isChildActive 
                            ? 'text-blue-400 font-medium font-semibold' 
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {child.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-800 shrink-0 bg-slate-900">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} hover:bg-slate-800 rounded-md p-2 cursor-pointer transition-colors`}>
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white font-semibold text-xs shrink-0 select-none">
            JD
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-slate-100 truncate">管理员</p>
              <p className="text-[10px] text-slate-500 truncate">admin@agent.dev</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
