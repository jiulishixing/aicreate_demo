import React, { useState } from 'react';
import { Company, Scenario } from '../types';
import { MOCK_SCENARIOS, MOCK_DATA } from '../constants';
import SmartCreateModal from './SmartCreateModal';
import Modal from './Modal';
import Toast from './Toast';

interface ImplementationWorkspaceProps {
  company?: Company;
  onBack: () => void;
}

const ImplementationWorkspace: React.FC<ImplementationWorkspaceProps> = ({ company, onBack }) => {
  const [isSmartCreateV2Open, setIsSmartCreateV2Open] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Track pushed scenarios by ID
  const [pushedScenarioIds, setPushedScenarioIds] = useState<number[]>([]);

  // Push Modal State
  const [pushModal, setPushModal] = useState<{
    isOpen: boolean; 
    scenario: Scenario | null;
    type: 'push' | 'cancel';
  }>({
    isOpen: false, 
    scenario: null,
    type: 'push'
  });
  const [toast, setToast] = useState<{message: string, type?: 'success' | 'error'} | null>(null);

  // Filter scenarios: 
  // 1. Exclude official scenarios as requested.
  // 2. If company is defined, only show scenarios for that company.
  // 3. If company is undefined, show all non-official scenarios.
  const filteredScenarios = MOCK_SCENARIOS.filter(scenario => {
    // New Requirement: Hide official scenarios
    if (scenario.isOfficial) return false;

    // Search Filter
    if (searchTerm && !scenario.title.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
    }

    // Context Filter (Specific Company Workspace vs Global)
    if (company) {
        return scenario.companyId === company.id;
    }

    return true;
  });

  const getTargetCompanyName = (scenario: Scenario) => {
    if (company) return company.name;
    if (scenario.companyId) {
        const c = MOCK_DATA.find(c => c.id === scenario.companyId);
        return c ? c.name : '该客户';
    }
    return '客户';
  };

  const handlePushClick = (scenario: Scenario) => {
      const isPushed = pushedScenarioIds.includes(scenario.id);
      setPushModal({ 
        isOpen: true, 
        scenario, 
        type: isPushed ? 'cancel' : 'push'
      });
  };

  const handleConfirmPush = () => {
      if (!pushModal.scenario) return;

      if (pushModal.type === 'push') {
          // Add to pushed list
          setPushedScenarioIds(prev => [...prev, pushModal.scenario!.id]);
          setToast({ message: '推送成功，客户可见', type: 'success' });
      } else {
          // Remove from pushed list
          setPushedScenarioIds(prev => prev.filter(id => id !== pushModal.scenario!.id));
          setToast({ message: '已取消推送，客户不可见', type: 'success' });
      }
      
      setPushModal({ isOpen: false, scenario: null, type: 'push' });
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden font-display relative">
      <SmartCreateModal isOpen={isSmartCreateV2Open} onClose={() => setIsSmartCreateV2Open(false)} />

      {/* Push Confirmation Modal */}
      <Modal 
        isOpen={pushModal.isOpen} 
        onClose={() => setPushModal({ isOpen: false, scenario: null, type: 'push' })}
        title={pushModal.type === 'push' 
            ? `确认推送至 ${pushModal.scenario ? getTargetCompanyName(pushModal.scenario) : ''}?` 
            : `确认取消推送?`
        }
        footer={
           <>
             <button 
                onClick={() => setPushModal({ isOpen: false, scenario: null, type: 'push' })} 
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded transition-colors"
             >
                取消
             </button>
             <button 
               onClick={handleConfirmPush} 
               className={`px-4 py-2 text-sm font-medium text-white rounded transition-colors shadow-sm ${
                   pushModal.type === 'push' 
                   ? 'bg-primary hover:bg-primary-dark' 
                   : 'bg-red-500 hover:bg-red-600'
               }`}
             >
               {pushModal.type === 'push' ? '确认推送' : '确认取消'}
             </button>
           </>
        }
      >
        <div className="text-sm text-slate-600 leading-relaxed py-2">
            {pushModal.type === 'push' 
                ? '推送后，客户即可在工作台看到该场景。'
                : '取消推送后，客户将无法查看该场景。'
            }
        </div>
      </Modal>

      {/* Toast Notification */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Workspace Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 shrink-0 flex items-center justify-between">
         <div className="flex flex-col">
            <nav className="flex items-center text-sm text-slate-500 mb-1">
              <button onClick={onBack} className="hover:text-primary transition-colors flex items-center">
                <span className="material-symbols-outlined mr-1" style={{ fontSize: '16px' }}>arrow_back</span>
                返回列表
              </button>
              <span className="mx-2">/</span>
              <span>AI陪练</span>
              <span className="mx-2">/</span>
              <span className="text-slate-800 font-medium">场景管理</span>
            </nav>
            <div className="flex items-center gap-3">
               <h1 className="text-xl font-bold text-slate-900">场景管理</h1>
               <span className="px-2 py-0.5 bg-blue-50 text-primary border border-blue-100 text-xs rounded font-medium">
                  {company ? `正在实施: ${company.name}` : '所有场景'}
               </span>
            </div>
         </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-[1600px] mx-auto space-y-6">
          
          {/* Toolbar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
             {/* Left Filters - Restored */}
             <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="relative group w-full md:w-80">
                  <input
                    type="text"
                    placeholder="搜索场景..."
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all hover:border-slate-300"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" style={{ fontSize: '18px' }}>search</span>
                </div>
             </div>

             {/* Right Actions */}
             <div className="flex items-center gap-2 shrink-0">
                <button 
                  onClick={() => setIsSmartCreateV2Open(true)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded text-sm text-slate-700 hover:text-primary hover:border-primary/30 transition-colors"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>auto_awesome</span>
                  智能创建V2
                </button>
                <button className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded text-sm hover:bg-primary-dark transition-colors shadow-sm">
                   <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
                   手动创建
                </button>
             </div>
          </div>

          {/* Scenario Grid */}
          {filteredScenarios.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
               {filteredScenarios.map(item => {
                 const isPushed = pushedScenarioIds.includes(item.id);
                 return (
                 <div key={item.id} className="group bg-white rounded-lg border border-slate-200 overflow-hidden hover:shadow-card transition-all duration-300 hover:-translate-y-1">
                    {/* Card Image Area */}
                    <div className={`h-40 w-full bg-gradient-to-br ${item.coverGradient} relative`}>
                       {/* Decorative elements */}
                       <div className="absolute -bottom-6 -right-6 size-24 bg-white/10 rounded-full blur-xl"></div>

                       {/* Pushed Status Indicator */}
                       {isPushed && (
                           <div className="absolute top-2 left-2 px-2 py-0.5 bg-green-500/90 backdrop-blur-sm text-white text-[10px] font-medium rounded shadow-sm z-10 flex items-center gap-1">
                               <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>check_circle</span>
                               已推送
                           </div>
                       )}

                       {/* Action Buttons (Visible on Hover) */}
                       <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                          <button 
                            className="size-7 bg-white/90 hover:bg-white text-slate-600 hover:text-primary rounded flex items-center justify-center shadow-sm backdrop-blur-sm transition-colors" 
                            title="编辑"
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>edit</span>
                          </button>
                          <button 
                            className={`size-7 bg-white/90 hover:bg-white text-slate-600 rounded flex items-center justify-center shadow-sm backdrop-blur-sm transition-colors ${isPushed ? 'hover:text-red-600' : 'hover:text-green-600'}`}
                            title={isPushed ? "取消推送" : "推送"}
                            onClick={() => handlePushClick(item)}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                                {isPushed ? 'unpublished' : 'rocket_launch'}
                            </span>
                          </button>
                          <button 
                            className="size-7 bg-white/90 hover:bg-white text-slate-600 hover:text-blue-600 rounded flex items-center justify-center shadow-sm backdrop-blur-sm transition-colors" 
                            title="统计"
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>bar_chart</span>
                          </button>
                          <button 
                            className="size-7 bg-white/90 hover:bg-white text-slate-600 hover:text-orange-600 rounded flex items-center justify-center shadow-sm backdrop-blur-sm transition-colors" 
                            title="复制"
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>content_copy</span>
                          </button>
                          <button 
                            className="size-7 bg-white/90 hover:bg-white text-slate-600 hover:text-red-600 rounded flex items-center justify-center shadow-sm backdrop-blur-sm transition-colors" 
                            title="删除"
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>delete</span>
                          </button>
                       </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-4">
                       {/* Tags */}
                       <div className="flex items-center gap-2 mb-2">
                          {item.isOfficial ? (
                             <span className="inline-block px-1.5 py-0.5 bg-yellow-50 text-yellow-600 text-xs font-medium rounded border border-yellow-100">
                                官方
                             </span>
                          ) : (
                             <span className="inline-block px-1.5 py-0.5 bg-blue-50 text-blue-600 text-xs font-medium rounded border border-blue-100 max-w-full truncate">
                                {/* Lookup company name from MOCK_DATA */}
                                {item.companyId ? (MOCK_DATA.find(c => c.id === item.companyId)?.name || '未知企业') : '未知企业'}
                             </span>
                          )}
                          
                          {item.status === 'draft' && (
                             <span className="inline-block px-1.5 py-0.5 bg-slate-100 text-slate-500 text-xs font-medium rounded border border-slate-200">
                                草稿
                             </span>
                          )}
                       </div>

                       <h3 className="text-slate-900 font-bold leading-tight mb-4 h-11 line-clamp-2" title={item.title}>
                          {item.title}
                       </h3>
                       
                       <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-50">
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>person</span>
                            {item.author}
                          </span>
                          <span className="font-mono">{item.updatedAt.split(' ')[0]}</span>
                       </div>
                    </div>
                 </div>
               );
               })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-lg border border-dashed border-slate-300 text-slate-400">
               <span className="material-symbols-outlined mb-2" style={{ fontSize: '48px' }}>search_off</span>
               <p>暂无相关场景</p>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
};

export default ImplementationWorkspace;