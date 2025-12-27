import React, { useState } from 'react';
import { MOCK_DATA, MOCK_SCENARIOS } from './constants';
import StatusBadge from './components/StatusBadge';
import Actions from './components/Actions';
import Sidebar from './components/Sidebar';
import { Company, RequestStatus } from './types';
import Modal from './components/Modal';
import Toast from './components/Toast';
import CreateRequestModal from './components/CreateRequestModal';
import DetailDrawer from './components/DetailDrawer';
import ImplementationWorkspace from './components/ImplementationWorkspace';
import ClientLinkView from './components/ClientLinkView';

const App: React.FC = () => {
  // Navigation State
  // 'list': Request List
  // 'workspace': Company specific workspace (requires workspaceCompanyId)
  // 'all_scenarios': All Scenarios view
  // 'client_link': Customer Link Simulator View
  const [currentView, setCurrentView] = useState<'list' | 'workspace' | 'all_scenarios' | 'client_link'>('list');
  const [workspaceCompanyId, setWorkspaceCompanyId] = useState<number | null>(null);

  const [data, setData] = useState<Company[]>(MOCK_DATA);
  const [searchTerm, setSearchTerm] = useState('');
  
  // UI States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  
  const [selectedItem, setSelectedItem] = useState<Company | null>(null);
  const [selectedScenarioId, setSelectedScenarioId] = useState<number | null>(null);
  const [toast, setToast] = useState<{message: string, type?: 'success' | 'error'} | null>(null);

  const filteredData = data.filter((item) =>
    item.name.includes(searchTerm) || item.contactName.includes(searchTerm)
  );

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  // --- Handlers ---

  const handleNavigate = (view: 'list' | 'all_scenarios' | 'client_link') => {
    setCurrentView(view);
    if (view === 'list' || view === 'all_scenarios' || view === 'client_link') {
      setWorkspaceCompanyId(null);
    }
  };

  const handleCreate = (newData: any) => {
    const newItem: Company = {
      id: Math.max(...data.map(d => d.id)) + 1,
      ...newData,
      initial: newData.name.charAt(0),
      initialBgColor: "bg-purple-50",
      initialTextColor: "text-purple-600",
      initialBorderColor: "border-purple-100",
      status: RequestStatus.PendingAuth,
      authLink: `https://auth.saas-ai.com/verify/token=${Date.now()}`,
      createTime: new Date().toISOString().split('T')[0],
      files: []
    };
    
    // Simulate API call
    setTimeout(() => {
      setData([newItem, ...data]);
      setIsCreateModalOpen(false);
      showToast('创建成功');
    }, 500);
  };

  // Trigger Invitation - Direct Copy (No Modal)
  const handleInvite = async (item: Company) => {
    // Default scope is 'team' as requested
    const scope = 'team';
    const link = `${item.authLink || 'https://auth.saas-ai.com/invite'}?scope=${scope}`;

    try {
      await navigator.clipboard.writeText(link);
      showToast('邀请链接已复制 (默认授权给实施团队)');
    } catch (err) {
      showToast('复制失败', 'error');
    }
  };

  // Mock function to check if auth is expired
  const checkAuthStatus = (id: number): boolean => {
    // In real scenario, check against API or token expiration
    return true; 
  };

  const handleImplement = (id: number) => {
    const item = data.find(i => i.id === id);
    if (!item) return;

    // 1. Pre-check: Auth
    if (!checkAuthStatus(id)) {
      showToast('授权已过期，无法进入实施', 'error');
      return;
    }

    // 2. Logic based on status
    if (item.status === RequestStatus.PendingImpl) {
      // Transition to In Progress
      const updatedData = data.map(d => 
        d.id === id ? { ...d, status: RequestStatus.Implementing } : d
      );
      setData(updatedData);
      showToast('进入实施模式，客户资料页已锁定');
    }

    // 3. Navigate to Workspace
    setWorkspaceCompanyId(id);
    setCurrentView('workspace');
  };

  const handleDeliverClick = (item: Company) => {
    setSelectedItem(item);
    setSelectedScenarioId(null);
    setIsConfirmModalOpen(true);
  };

  const confirmDeliver = () => {
    if (!selectedItem) return;
    
    // Check if we need a scenario selection
    const deliveryScenarios = MOCK_SCENARIOS.filter(s => s.companyId === selectedItem.id);
    if (deliveryScenarios.length > 0 && !selectedScenarioId) {
      showToast('请选择要交付的场景', 'error');
      return;
    }
    
    // Simulate API update
    const updatedData = data.map(d => 
      d.id === selectedItem.id ? { ...d, status: RequestStatus.Delivered } : d
    );
    setData(updatedData);
    setIsConfirmModalOpen(false);
    setSelectedItem(null);
    setSelectedScenarioId(null);
    showToast('交付成功');
  };

  const handleViewDetails = (item: Company) => {
    setSelectedItem(item);
    setIsDetailDrawerOpen(true);
  };

  const handleBackToList = () => {
    setCurrentView('list');
    setWorkspaceCompanyId(null);
  };

  // Helper to get scenarios for delivery modal
  const getDeliveryScenarios = () => {
    if (!selectedItem) return [];
    return MOCK_SCENARIOS.filter(s => s.companyId === selectedItem.id);
  };

  // --- Render View Logic ---
  
  if (currentView === 'workspace' && workspaceCompanyId) {
    const company = data.find(c => c.id === workspaceCompanyId);
    if (company) {
      return (
        <div className="h-screen w-full flex bg-background-light font-display">
           <Sidebar currentView={currentView} onNavigate={handleNavigate} />
           <div className="flex-1 h-full relative">
             <ImplementationWorkspace company={company} onBack={handleBackToList} />
             {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
           </div>
        </div>
      );
    }
  }

  if (currentView === 'all_scenarios') {
    return (
      <div className="h-screen w-full flex bg-background-light font-display">
          <Sidebar currentView={currentView} onNavigate={handleNavigate} />
          <div className="flex-1 h-full relative">
            <ImplementationWorkspace onBack={handleBackToList} />
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
          </div>
      </div>
    );
  }

  if (currentView === 'client_link') {
    return (
      <div className="h-screen w-full flex bg-background-light font-display">
          <Sidebar currentView={currentView} onNavigate={handleNavigate} />
          <div className="flex-1 h-full relative">
            <ClientLinkView companies={data} />
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
          </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex bg-background-light font-display">
      <Sidebar currentView={currentView} onNavigate={handleNavigate} />

      {/* Global Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Create Modal */}
      <CreateRequestModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        onSubmit={handleCreate} 
      />

      {/* Detail Drawer */}
      <DetailDrawer 
        isOpen={isDetailDrawerOpen}
        onClose={() => setIsDetailDrawerOpen(false)}
        item={selectedItem}
      />

      {/* Confirm Delivery Modal */}
      <Modal 
        isOpen={isConfirmModalOpen} 
        onClose={() => setIsConfirmModalOpen(false)}
        title="确认交付实施"
        footer={
           <>
             <button onClick={() => setIsConfirmModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded transition-colors">取消</button>
             <button 
               onClick={confirmDeliver} 
               disabled={getDeliveryScenarios().length > 0 && !selectedScenarioId}
               className={`px-4 py-2 text-sm font-medium rounded shadow-sm transition-colors ${
                 (getDeliveryScenarios().length > 0 && !selectedScenarioId)
                   ? 'bg-slate-300 text-white cursor-not-allowed'
                   : 'bg-orange-500 text-white hover:bg-orange-600'
               }`}
             >
               确认交付
             </button>
           </>
        }
      >
        {selectedItem && (
          <div className="space-y-5">
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-100 flex items-start gap-3">
              <span className="material-symbols-outlined text-orange-500 shrink-0 mt-0.5">info</span>
              <div className="text-sm">
                <p className="font-bold text-orange-800 mb-1">即将交付给: {selectedItem.name}</p>
                <p className="text-orange-700 leading-relaxed opacity-90">
                  交付后，选定的场景将正式部署到客户环境。请确认场景内容已通过测试。
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center justify-between">
                <span>选择交付场景</span>
                <span className="text-xs font-normal text-slate-500">共 {getDeliveryScenarios().length} 个关联场景</span>
              </h4>
              
              {getDeliveryScenarios().length > 0 ? (
                <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                  {getDeliveryScenarios().map(scenario => (
                    <label 
                      key={scenario.id}
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedScenarioId === scenario.id 
                          ? 'border-orange-500 bg-orange-50/30 ring-1 ring-orange-500/20' 
                          : 'border-slate-200 hover:border-orange-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="pt-0.5">
                        <input 
                          type="radio" 
                          name="delivery_scenario" 
                          className="sr-only"
                          checked={selectedScenarioId === scenario.id}
                          onChange={() => setSelectedScenarioId(scenario.id)}
                        />
                        <div className={`size-4 rounded-full border flex items-center justify-center transition-colors ${
                          selectedScenarioId === scenario.id ? 'border-orange-500 bg-orange-500' : 'border-slate-300 bg-white'
                        }`}>
                          {selectedScenarioId === scenario.id && <div className="size-1.5 rounded-full bg-white" />}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-slate-900 text-sm truncate block">{scenario.title}</span>
                          {scenario.isOfficial && <span className="text-[10px] px-1 bg-yellow-100 text-yellow-700 rounded border border-yellow-200 shrink-0">官方</span>}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                          <span>作者: {scenario.author}</span>
                          <span>更新: {scenario.updatedAt.split(' ')[0]}</span>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border border-dashed border-slate-200 rounded-lg bg-slate-50">
                  <span className="material-symbols-outlined text-slate-300 block mb-2" style={{ fontSize: '32px' }}>content_paste_off</span>
                  <p className="text-sm text-slate-500 mb-3">该企业下暂无关联场景</p>
                  <button 
                    onClick={() => {
                      setIsConfirmModalOpen(false);
                      if (selectedItem) handleImplement(selectedItem.id);
                    }}
                    className="text-primary hover:text-primary-dark text-sm font-medium inline-flex items-center gap-1"
                  >
                    <span>前往工作台创建</span>
                    <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_forward</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full relative overflow-hidden">
        
        {/* Mobile Header */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center px-4 md:hidden justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="size-8 bg-emerald-500 rounded flex items-center justify-center text-white">
               <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>school</span>
            </div>
            <span className="font-bold text-slate-800">授客AI</span>
          </div>
          <button className="text-slate-500">
             <span className="material-symbols-outlined">menu</span>
          </button>
        </header>

        {/* Top Header */}
        <header className="h-14 bg-white border-b border-slate-200 hidden md:flex items-center justify-end px-8 shrink-0">
           <div className="flex items-center gap-6 text-sm">
             <a href="#" className="flex items-center gap-1 text-slate-600 hover:text-primary font-medium">
               <span>开启学习</span>
               <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>chevron_right</span>
             </a>
             <button className="text-slate-500 hover:text-slate-800">
               <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>translate</span>
             </button>
             <div className="flex items-center gap-2 pl-4 border-l border-slate-200">
                <div className="size-8 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xs">
                  LA
                </div>
                <span className="text-slate-700">laiyunfei</span>
             </div>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:px-8 lg:py-6 scroll-smooth">
          <div className="max-w-[1600px] mx-auto flex flex-col gap-5">
            
            {/* Breadcrumbs */}
            <nav className="flex text-sm text-slate-500">
              <span className="hover:text-primary transition-colors cursor-pointer">超管</span>
              <span className="mx-2 text-slate-400">/</span>
              <span className="text-slate-800 font-medium">实施需求</span>
            </nav>

            {/* Page Title & Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">实施请求管理</h1>
                <p className="text-slate-500 mt-1 text-sm">管理企业客户的 AI 陪练方案实施进度与状态。</p>
              </div>
              <button 
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-primary hover:bg-primary-dark text-white text-sm font-medium py-2 px-4 rounded shadow-sm flex items-center gap-2 transition-all active:scale-95 w-fit whitespace-nowrap"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add</span>
                <span>新建请求</span>
              </button>
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
              <div className="relative w-full md:w-72 group">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" style={{ fontSize: '18px' }}>search</span>
                <input
                  type="text"
                  className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all hover:border-primary"
                  placeholder="搜索公司名称或联系人..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <button className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-300 hover:border-primary hover:text-primary rounded text-sm text-slate-600 transition-colors whitespace-nowrap">
                  <span>所有状态</span>
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>expand_more</span>
                </button>
                <button className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-300 hover:border-primary hover:text-primary rounded text-sm text-slate-600 transition-colors whitespace-nowrap">
                  <span>所在地区</span>
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>expand_more</span>
                </button>
                <button className="inline-flex items-center gap-1 px-3 py-1.5 text-primary hover:bg-primary/5 rounded text-sm font-medium transition-colors ml-auto md:ml-0 whitespace-nowrap">
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>filter_list</span>
                  <span>更多筛选</span>
                </button>
              </div>
            </div>

            {/* Data Table */}
            <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse whitespace-nowrap">
                  <thead>
                    <tr className="bg-[#fafafa] border-b border-slate-200 text-sm text-slate-600 font-medium">
                      <th className="px-6 py-4 min-w-[200px]">公司名称</th>
                      <th className="px-6 py-4">联系人</th>
                      <th className="px-6 py-4">手机号</th>
                      <th className="px-6 py-4">所在地区</th>
                      <th className="px-6 py-4">团队规模</th>
                      <th className="px-6 py-4 text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredData.map((item) => (
                      <tr key={item.id} className="hover:bg-[#f0f9ff] transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`size-8 rounded flex items-center justify-center font-bold border shrink-0 ${item.initialBgColor} ${item.initialTextColor} ${item.initialBorderColor}`}>
                              {item.initial}
                            </div>
                            <span className="font-medium text-slate-900">{item.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-700">{item.contactName}</td>
                        <td className="px-6 py-4 text-slate-500 font-mono">{item.phoneNumber}</td>
                        <td className="px-6 py-4 text-slate-600">{item.region}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-600 text-xs">{item.teamSize}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Actions 
                            status={item.status}
                            item={item}
                            onInvite={handleInvite}
                            onImplement={handleImplement}
                            onDeliver={handleDeliverClick}
                            onViewDetails={handleViewDetails}
                          />
                        </td>
                      </tr>
                    ))}
                    {filteredData.length === 0 && (
                       <tr>
                         <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                           没有找到匹配的数据
                         </td>
                       </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="px-6 py-3 border-t border-slate-200 bg-white flex items-center justify-between">
                <p className="text-xs text-slate-500">显示 1-{filteredData.length} 共 {MOCK_DATA.length} 条</p>
                <div className="flex gap-1">
                  <button className="size-7 flex items-center justify-center rounded border border-slate-200 text-slate-300 cursor-not-allowed bg-slate-50">
                    <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>chevron_left</span>
                  </button>
                  <button className="size-7 flex items-center justify-center rounded border border-primary bg-white text-primary text-xs font-medium">1</button>
                  <button className="size-7 flex items-center justify-center rounded border border-slate-200 text-slate-300 cursor-not-allowed bg-slate-50">
                    <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>chevron_right</span>
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default App;