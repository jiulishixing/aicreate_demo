import React, { useState } from 'react';
import Modal from './Modal';
import { Company, RequestStatus } from '../types';

interface CreateRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Company, 'id' | 'status' | 'createTime' | 'files' | 'initial' | 'initialBgColor' | 'initialTextColor' | 'initialBorderColor'>) => void;
}

const CreateRequestModal: React.FC<CreateRequestModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    contactName: '',
    phoneNumber: '',
    region: '华北',
    teamSize: '5,000+'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.contactName || !formData.phoneNumber) return;
    
    // Basic phone validation
    if (!/^1[3-9]\d{9}$/.test(formData.phoneNumber.replace(/-/g, ''))) {
      alert('请输入有效的手机号');
      return;
    }

    onSubmit(formData);
    setFormData({
      name: '',
      contactName: '',
      phoneNumber: '',
      region: '华北',
      teamSize: '5,000+'
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="新建实施请求"
      footer={
        <>
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded transition-colors">取消</button>
          <button onClick={handleSubmit} className="px-4 py-2 text-sm font-medium bg-primary text-white rounded hover:bg-primary-dark transition-colors shadow-sm">
            确认创建
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">企业ID <span className="text-red-500">*</span></label>
          <input
            type="text"
            required
            className="w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm py-2 px-3 border"
            placeholder="请输入企业ID"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">联系人 <span className="text-red-500">*</span></label>
            <input
              type="text"
              required
              className="w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm py-2 px-3 border"
              placeholder="姓名"
              value={formData.contactName}
              onChange={e => setFormData({...formData, contactName: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">手机号 <span className="text-red-500">*</span></label>
            <input
              type="tel"
              required
              className="w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm py-2 px-3 border"
              placeholder="11位手机号"
              value={formData.phoneNumber}
              onChange={e => setFormData({...formData, phoneNumber: e.target.value})}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">所在地区</label>
            <select
              className="w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm py-2 px-3 border bg-white"
              value={formData.region}
              onChange={e => setFormData({...formData, region: e.target.value})}
            >
              <option value="华北">华北</option>
              <option value="华东">华东</option>
              <option value="华南">华南</option>
              <option value="西南">西南</option>
              <option value="西北">西北</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">团队规模</label>
            <select
              className="w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm py-2 px-3 border bg-white"
              value={formData.teamSize}
              onChange={e => setFormData({...formData, teamSize: e.target.value})}
            >
              <option value="5,000+">5,000+</option>
              <option value="10,000+">10,000+</option>
              <option value="50,000+">50,000+</option>
            </select>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default CreateRequestModal;