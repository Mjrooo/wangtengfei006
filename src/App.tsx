import React, { useState } from 'react';
import { Sidebar, MENU_ITEMS } from './components/Sidebar';
import { Workbench } from './components/Workbench';
import { AgentDev } from './components/AgentDev';
import { AgentManage } from './components/AgentManage';
import { ModelManage } from './components/ModelManage';
import { DataManage } from './components/DataManage';
import { CollabDev } from './components/CollabDev';
import { MonitorOps } from './components/MonitorOps';
import { SystemManage } from './components/SystemManage';
import { 
  Bell, 
  Layers, 
  HelpCircle, 
  Globe, 
  Settings, 
  TrendingUp, 
  BookOpen, 
  AlertTriangle,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [currentWorkspace, setCurrentWorkspace] = useState<string>('w-1');

  // Find active item names for breadcrumbs
  const activeMenuInfo = React.useMemo(() => {
    for (const menu of MENU_ITEMS) {
      const child = menu.children.find(c => c.id === currentTab);
      if (child) {
        return {
          parentName: menu.name,
          childName: child.name,
          path: child.path
        };
      }
    }
    return { parentName: '工作台', childName: '系统首页', path: 'workbench/overview' };
  }, [currentTab]);

  return (
    <div id="app-root-container" className="h-screen w-screen flex bg-slate-50 text-slate-800 overflow-hidden font-sans">
      {/* 1. Sidebar Left */}
      <Sidebar 
        currentTab={currentTab} 
        onSelectTab={setCurrentTab} 
        collapsed={collapsed} 
        setCollapsed={setCollapsed} 
      />

      {/* 2. Main Body Left-Right */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header bar top */}
        <header id="main-app-header" className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 select-none">
          {/* Breadcrumbs Left */}
          <div className="flex items-center space-x-2 text-slate-500 text-sm">
            <span>{activeMenuInfo.parentName}</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-medium">{activeMenuInfo.childName}</span>
          </div>

          {/* Quick Stats & Controls Right */}
          <div className="flex items-center gap-4">
            {/* Active Workspace Selector */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 border border-slate-200 bg-slate-50 p-1 px-2.5 rounded-lg">
              <span className="shrink-0 font-medium text-slate-400">项目空间:</span>
              <select 
                id="header-workspace-select"
                value={currentWorkspace} 
                onChange={e => setCurrentWorkspace(e.target.value)}
                className="bg-transparent font-bold !text-slate-800 focus:outline-none cursor-pointer text-xs"
              >
                <option value="w-1">电商零售售后空间</option>
                <option value="w-2">基础算法与模型中心</option>
              </select>
            </div>

            {/* Quick Status Pill */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs px-2.5 py-1 bg-emerald-50 rounded-full border border-emerald-100 text-emerald-600 font-semibold shrink-0">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              <span>北京算力群良好 (Latency 45ms)</span>
            </div>

            {/* Notifications and FAQ links */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button 
                onClick={() => setCurrentTab('messages')}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg relative"
                title="消息通知"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping"></span>
              </button>
              <button 
                onClick={() => alert('JD-AgentOS Help documentation is hosted at: https://company-wiki/agentos/guide')}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg"
                title="官方使用手册文件"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* 3. Screen Body containing selected sub tab content */}
        <main className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200">
          <div className="max-w-7xl mx-auto h-full">
            {/* Workbench Routes */}
            {activeMenuInfo.path.startsWith('workbench/') && (
              <Workbench 
                currentSubTab={currentTab} 
                onNavigateTo={setCurrentTab} 
              />
            )}

            {/* AgentDev Routes */}
            {activeMenuInfo.path.startsWith('agent-dev/') && (
              <AgentDev 
                currentSubTab={currentTab} 
              />
            )}

            {/* AgentManage Routes */}
            {activeMenuInfo.path.startsWith('agent-manage/') && (
              <AgentManage 
                currentSubTab={currentTab} 
              />
            )}

            {/* ModelManage Routes */}
            {activeMenuInfo.path.startsWith('model-manage/') && (
              <ModelManage 
                currentSubTab={currentTab} 
              />
            )}

            {/* DataManage Routes */}
            {activeMenuInfo.path.startsWith('data-manage/') && (
              <DataManage 
                currentSubTab={currentTab} 
              />
            )}

            {/* CollabDev Routes */}
            {activeMenuInfo.path.startsWith('collab-dev/') && (
              <CollabDev 
                currentSubTab={currentTab} 
              />
            )}

            {/* MonitorOps Routes */}
            {activeMenuInfo.path.startsWith('monitor-ops/') && (
              <MonitorOps 
                currentSubTab={currentTab} 
              />
            )}

            {/* SystemManage Routes */}
            {activeMenuInfo.path.startsWith('system-manage/') && (
              <SystemManage 
                currentSubTab={currentTab} 
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
