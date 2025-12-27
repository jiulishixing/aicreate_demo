import React, { useState } from 'react';
import { Company, RequestStatus, KnowledgeBase } from '../types';
import { MOCK_KNOWLEDGE_BASES } from '../constants';
import CreateKbModal, { KbData } from './CreateKbModal';
import Modal from './Modal';
import Toast from './Toast';

interface ClientLinkViewProps {
  companies: Company[];
}

const ClientLinkView: React.FC<ClientLinkViewProps> = ({ companies }) => {
  // Default to the first company or one with PendingAuth for the demo
  const [selectedId, setSelectedId] = useState<number>(companies[0]?.id || 0);
  const selectedCompany = companies.find(c => c.id === selectedId);

  // Validity State
  const [validityType, setValidityType] = useState<string>('30天');
  const [customDays, setCustomDays] = useState<string>('');

  // Knowledge Bases State
  const [kbs, setKbs] = useState<KnowledgeBase[]>([
    // Start with one example if desired, or empty
    MOCK_KNOWLEDGE_BASES[0] 
  ]);
  const [isCreateKbOpen, setIsCreateKbOpen] = useState(false);
  const [editingKb, setEditingKb] = useState<KnowledgeBase | null>(null);
  const [isLinkKbOpen, setIsLinkKbOpen] = useState(false);
  const [toast, setToast] = useState<{message: string, type?: 'success' | 'error'} | null>(null);

  const handleValidityChange = (type: string) => {
      setValidityType(type);
      if (type !== 'custom') {
          setCustomDays('');
      }
  };

  const handleCustomDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value.replace(/\D/g, ''); // numbers only
      setCustomDays(val);
      if (val) {
          setValidityType('custom');
      }
  };

  const handleCreateKb = (data: KbData) => {
      const newKb: KnowledgeBase = {
          id: `new_kb_${Date.now()}`,
          name: data.name,
          desc: data.description,
          tags: data.tags,
          type: 'doc',
          docCount: 0
      };
      setKbs([...kbs, newKb]);
      setToast({ message: '知识库创建成功', type: 'success' });
  };

  const handleSaveKb = (data: KbData) => {
      setKbs(kbs.map(kb => kb.id === data.id ? {
          ...kb,
          name: data.name,
          desc: data.description,
          tags: data.tags
      } : kb));
      setToast({ message: '知识库更新成功', type: 'success' });
      setEditingKb(null);
  };

  const handleLinkKb = (kb: KnowledgeBase) => {
      if (kbs.some(k => k.id === kb.id)) {
          setToast({ message: '该知识库已关联', type: 'error' });
          return;
      }
      setKbs([...kbs, kb]);
      setToast({ message: '关联成功', type: 'success' });
      setIsLinkKbOpen(false);
  };

  const handleUnlinkKb = (id: string) => {
      setKbs(kbs.filter(k => k.id !== id));
      setToast({ message: '已解除关联', type: 'success' });
  };

  const handleEditClick = (kb: KnowledgeBase) => {
      setEditingKb(kb);
      setIsCreateKbOpen(true);
  };

  const handleCloseKbModal = () => {
      setIsCreateKbOpen(false);
      setEditingKb(null);
  };

  if (!selectedCompany) return <div className="p-8 text-center text-slate-500 font-display">暂无数据</div>;

  const renderContent = () => {
    // 1. Pending States (PendingAuth / PendingImpl) -> Show Knowledge Base Config View
    if (selectedCompany.status === RequestStatus.PendingAuth || selectedCompany.status === RequestStatus.PendingImpl) {
      return (
        <div className="max-w-4xl mx-auto pt-12 pb-20 px-4 font-display">
            <h1 className="text-2xl font-bold text-slate-900 mb-6 tracking-tight">知识库配置</h1>
            <p className="text-slate-500 text-sm mb-8 leading-relaxed">请创建新的知识库并上传资料，或关联企业下已有的知识库。</p>
            
            {/* Knowledge Bases List */}
            <div className="space-y-4 mb-8">
                {kbs.length > 0 ? (
                    kbs.map(kb => (
                        <div key={kb.id} className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-4 shadow-sm hover:shadow-md transition-all group relative">
                            <div className="size-12 rounded-lg bg-blue-50 text-primary flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors shadow-sm">
                                <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>folder_open</span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-slate-900 truncate pr-16">{kb.name}</h4>
                                <p className="text-xs text-slate-500 mt-1 line-clamp-1 leading-relaxed">{kb.desc || '暂无描述'}</p>
                                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                                    <span className="px-2 py-0.5 bg-slate-50 text-slate-500 text-[10px] rounded border border-slate-100 flex items-center gap-1 font-medium">
                                        <span className="material-symbols-outlined text-[12px]">description</span>
                                        {kb.docCount || 0} 份文档
                                    </span>
                                    {kb.tags && kb.tags.map(tag => (
                                        <span key={tag} className="px-2 py-0.5 bg-blue-50/50 text-primary text-[10px] rounded border border-blue-50 font-medium">#{tag}</span>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center gap-1 absolute top-4 right-4">
                                <button 
                                    onClick={() => handleEditClick(kb)}
                                    className="text-slate-300 hover:text-primary p-2 transition-colors rounded-full hover:bg-blue-50"
                                    title="编辑知识库"
                                >
                                    <span className="material-symbols-outlined text-[20px]">edit</span>
                                </button>
                                <button 
                                    onClick={() => handleUnlinkKb(kb.id)}
                                    className="text-slate-300 hover:text-red-500 p-2 transition-colors rounded-full hover:bg-red-50"
                                    title="解除关联"
                                >
                                    <span className="material-symbols-outlined text-[20px]">link_off</span>
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-slate-400">
                        <span className="material-symbols-outlined mb-3 opacity-40" style={{ fontSize: '48px' }}>folder_off</span>
                        <p className="text-sm font-medium">暂无关联的知识库</p>
                    </div>
                )}
                
                {/* Actions */}
                <div className="grid grid-cols-2 gap-4 mt-6">
                    <button 
                        onClick={() => setIsCreateKbOpen(true)} 
                        className="flex flex-col items-center justify-center gap-2 py-6 border-2 border-dashed border-slate-200 rounded-xl hover:border-primary hover:bg-blue-50/30 text-slate-600 hover:text-primary transition-all group bg-white shadow-sm"
                    >
                        <div className="size-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                             <span className="material-symbols-outlined text-[24px]">add_circle</span>
                        </div>
                        <span className="font-bold text-sm tracking-wide">新建知识库</span>
                    </button>
                    <button 
                        onClick={() => setIsLinkKbOpen(true)}
                        className="flex flex-col items-center justify-center gap-2 py-6 border-2 border-dashed border-slate-200 rounded-xl hover:border-primary hover:bg-blue-50/30 text-slate-600 hover:text-primary transition-all group bg-white shadow-sm"
                    >
                        <div className="size-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                             <span className="material-symbols-outlined text-[24px]">link</span>
                        </div>
                        <span className="font-bold text-sm tracking-wide">授权已有知识库</span>
                    </button>
                </div>
            </div>

            {/* Validity Control Module */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 mb-10 shadow-sm border-l-4 border-l-primary">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="flex items-center gap-3.5">
                         <div className="size-11 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                            <span className="material-symbols-outlined text-[24px]">security</span>
                         </div>
                         <div>
                            <h4 className="font-bold text-slate-900 text-sm">知识库授权有效期</h4>
                            <p className="text-xs text-slate-500 mt-1">设定知识库保留时长，到期自动销毁</p>
                         </div>
                    </div>
                    
                    <div className="flex items-center bg-slate-50 p-1 rounded-lg border border-slate-200 shadow-inner">
                        {['7天', '30天', '90天', '永久'].map((period) => (
                            <button
                                key={period}
                                onClick={() => handleValidityChange(period)}
                                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                                    validityType === period 
                                    ? 'bg-white text-primary shadow-sm' 
                                    : 'text-slate-500 hover:text-slate-700'
                                }`}
                            >
                                {period}
                            </button>
                        ))}
                        <div className="w-px h-4 bg-slate-200 mx-1"></div>
                        <div className={`flex items-center gap-1 px-2 py-0.5 ml-1 rounded-md transition-all ${validityType === 'custom' ? 'bg-white shadow-sm ring-1 ring-primary/10' : ''}`}>
                             <input 
                                type="text" 
                                placeholder="自定义"
                                value={customDays}
                                onChange={handleCustomDaysChange}
                                className="w-12 text-xs bg-transparent border-none p-1 focus:ring-0 text-center text-slate-700 placeholder:text-slate-400 font-bold"
                             />
                             <span className="text-xs text-slate-500 pr-1 font-medium">天</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center mb-10">
                <button className={`w-72 py-3 font-bold rounded-xl transition-all shadow-md active:scale-95 ${
                    kbs.length > 0 
                    ? 'bg-primary text-white hover:bg-primary-dark shadow-primary/20' 
                    : 'bg-slate-200 text-white cursor-not-allowed'
                }`}>
                    提交申请
                </button>
            </div>

            {/* Footer Privacy Note */}
            <div className="text-center bg-slate-50/50 py-4 px-8 rounded-full border border-slate-100 mx-auto w-fit">
                <p className="text-[11px] text-slate-400 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">info</span>
                    您的资料仅用于本次 Demo 构建，演示结束后将彻底销毁或归档，绝不外泄。
                </p>
            </div>
        </div>
      );
    }

    // 2. Implementing State -> Show Implementing View
    if (selectedCompany.status === RequestStatus.Implementing) {
        return (
            <div className="max-w-2xl mx-auto pt-32 px-4 text-center font-display">
                <div className="size-24 bg-orange-50 rounded-3xl flex items-center justify-center text-orange-500 mx-auto mb-8 animate-bounce shadow-lg shadow-orange-100/50">
                    <span className="material-symbols-outlined" style={{fontSize: '48px'}}>engineering</span>
                </div>
                <h1 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">专家正在实施中</h1>
                <p className="text-slate-500 leading-relaxed font-medium">
                    我们的专家团队正在根据您提供的资料为您定制 AI 陪练场景。<br/>
                    请耐心等待，我们会在完成后第一时间通知您。
                </p>
            </div>
        );
    }

    // 3. Delivered State -> Show Delivered View
    if (selectedCompany.status === RequestStatus.Delivered) {
        return (
            <div className="max-w-2xl mx-auto pt-32 px-4 text-center font-display">
                <div className="size-24 bg-emerald-50 rounded-3xl flex items-center justify-center text-emerald-500 mx-auto mb-8 shadow-lg shadow-emerald-100/50">
                    <span className="material-symbols-outlined" style={{fontSize: '48px'}}>check_circle</span>
                </div>
                <h1 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">交付已完成</h1>
                <p className="text-slate-500 mb-10 leading-relaxed font-medium">
                    您的 AI 陪练场景已构建完成并交付。<br/>
                    请前往您的企业工作台查看和使用。
                </p>
                <button className="px-8 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all active:scale-95">
                    立即体验
                </button>
            </div>
        );
    }

    return null;
  };

  return (
    <div className="flex flex-col h-full bg-[#F8FAFC] font-display">
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        <CreateKbModal 
            isOpen={isCreateKbOpen} 
            onClose={handleCloseKbModal} 
            onCreate={handleCreateKb}
            onSave={handleSaveKb}
            initialData={editingKb}
        />

        {/* Link KB Modal */}
        <Modal
            isOpen={isLinkKbOpen}
            onClose={() => setIsLinkKbOpen(false)}
            title="授权已有知识库"
        >
            <div className="max-h-[400px] overflow-y-auto -mx-2 px-2 space-y-2.5">
                {MOCK_KNOWLEDGE_BASES.map(kb => {
                    const isSelected = kbs.some(k => k.id === kb.id);
                    return (
                        <div 
                            key={kb.id} 
                            onClick={() => !isSelected && handleLinkKb(kb)}
                            className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all ${
                                isSelected 
                                ? 'bg-slate-50 border-slate-100 cursor-not-allowed opacity-60' 
                                : 'bg-white border-slate-200 hover:border-primary hover:bg-blue-50/20 cursor-pointer shadow-sm hover:shadow-md'
                            }`}
                        >
                            <div className="size-11 rounded-lg bg-slate-50 flex items-center justify-center text-slate-500 shrink-0 shadow-inner">
                                <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>folder</span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                                    <span className="truncate">{kb.name}</span>
                                    {isSelected && <span className="text-[10px] bg-slate-200 text-slate-500 px-2 py-0.5 rounded-full font-bold">已关联</span>}
                                </div>
                                <div className="text-xs text-slate-500 mt-0.5 line-clamp-1 leading-relaxed">{kb.desc}</div>
                            </div>
                            {!isSelected && (
                                <div className="size-8 rounded-full hover:bg-white flex items-center justify-center text-slate-300 hover:text-primary transition-colors">
                                    <span className="material-symbols-outlined text-[20px]">add_link</span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </Modal>

        {/* Simulator Toolbar (Admin only view) */}
        <div className="bg-white border-b border-slate-200 px-6 py-3 shrink-0 flex items-center justify-between shadow-sm z-10">
            <div className="flex items-center gap-3">
                <span className="bg-slate-800 text-white text-[10px] px-2.5 py-1 rounded font-black uppercase tracking-widest">Simulator</span>
                <span className="text-sm text-slate-600 font-bold">预览客户侧页面视图:</span>
            </div>
            <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 font-bold">模拟客户身份:</span>
                <select 
                    className="bg-slate-50 border border-slate-200 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary min-w-[280px] text-slate-700 shadow-inner font-bold"
                    value={selectedId}
                    onChange={(e) => setSelectedId(Number(e.target.value))}
                >
                    {companies.map(c => (
                        <option key={c.id} value={c.id}>
                            {c.name} ({c.status === 'pending_auth' ? '待授权' : c.status === 'pending_impl' ? '待实施' : c.status === 'implementing' ? '实施中' : '已交付'})
                        </option>
                    ))}
                </select>
            </div>
        </div>

        {/* Client View Content */}
        <div className="flex-1 overflow-y-auto scroll-smooth">
             {renderContent()}
        </div>
    </div>
  );
};

export default ClientLinkView;