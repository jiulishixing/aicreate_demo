import React, { useState } from 'react';
import Modal from './Modal';
import { Company } from '../types';

interface GenerateLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: Company | null;
  onConfirm: (link: string) => void;
}

const GenerateLinkModal: React.FC<GenerateLinkModalProps> = ({ isOpen, onClose, item, onConfirm }) => {
  const [scope, setScope] = useState<'private' | 'team'>('private');

  const handleConfirm = () => {
    if (!item) return;
    // Append scope parameter to simulate different link generation
    const link = `${item.authLink || 'https://auth.saas-ai.com/invite'}?scope=${scope}`;
    onConfirm(link);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="生成邀请链接"
      footer={
        <>
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded transition-colors">取消</button>
          <button 
            onClick={handleConfirm} 
            className="px-4 py-2 text-sm font-medium bg-primary text-white rounded hover:bg-primary-dark transition-colors shadow-sm"
          >
            生成并复制
          </button>
        </>
      }
    >
      <div className="space-y-6 font-display">
        {/* Section 1: User Info */}
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-2">邀请人</label>
           <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="size-10 rounded-full bg-blue-100 text-primary flex items-center justify-center font-bold text-sm shadow-sm border border-blue-200 shrink-0">
                 王
              </div>
              <div>
                 <div className="text-sm font-medium text-slate-900">王强 <span className="text-slate-500 font-normal">(客户成功经理)</span></div>
                 <div className="text-xs text-slate-500 font-mono mt-0.5">138-1234-5678</div>
              </div>
           </div>
        </div>

        {/* Section 2: Authorization Scope */}
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-2">资料授权对象 <span className="text-red-500">*</span></label>
           <div className="space-y-3">
              {/* Option A */}
              <label 
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                  scope === 'private' 
                    ? 'border-primary bg-blue-50/50 ring-1 ring-primary/20 shadow-sm' 
                    : 'border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                }`}
                onClick={() => setScope('private')}
              >
                 <div className="pt-0.5 shrink-0">
                    <div className={`size-4 rounded-full border flex items-center justify-center transition-colors ${
                      scope === 'private' ? 'border-primary bg-primary' : 'border-slate-300 bg-white'
                    }`}>
                       {scope === 'private' && <div className="size-1.5 rounded-full bg-white" />}
                    </div>
                 </div>
                 <div>
                    <div className={`text-sm font-medium mb-0.5 ${scope === 'private' ? 'text-primary' : 'text-slate-900'}`}>仅授权给我 (私密)</div>
                    <div className="text-xs text-slate-500 leading-relaxed">仅您有权查看客户上传的资料，保障数据隐私。</div>
                 </div>
              </label>

              {/* Option B */}
              <label 
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                  scope === 'team' 
                    ? 'border-primary bg-blue-50/50 ring-1 ring-primary/20 shadow-sm' 
                    : 'border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                }`}
                onClick={() => setScope('team')}
              >
                 <div className="pt-0.5 shrink-0">
                    <div className={`size-4 rounded-full border flex items-center justify-center transition-colors ${
                      scope === 'team' ? 'border-primary bg-primary' : 'border-slate-300 bg-white'
                    }`}>
                       {scope === 'team' && <div className="size-1.5 rounded-full bg-white" />}
                    </div>
                 </div>
                 <div>
                    <div className={`text-sm font-medium mb-0.5 ${scope === 'team' ? 'text-primary' : 'text-slate-900'}`}>授权给实施团队 (协作)</div>
                    <div className="text-xs text-slate-500 leading-relaxed">团队内所有实施专家均可查看和下载资料。</div>
                 </div>
              </label>
           </div>
        </div>
      </div>
    </Modal>
  );
};

export default GenerateLinkModal;