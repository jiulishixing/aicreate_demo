import React, { useState, useEffect } from 'react';
import { KnowledgeBase } from '../types';

export interface KbData {
  id?: string;
  name: string;
  description: string;
  tags: string[];
  visibility?: string[];
  management?: string[];
}

interface CreateKbModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate?: (data: KbData) => void;
  onSave?: (data: KbData) => void;
  initialData?: KnowledgeBase | null;
}

const CreateKbModal: React.FC<CreateKbModalProps> = ({ isOpen, onClose, onCreate, onSave, initialData }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [visibility, setVisibility] = useState<string[]>(['全企业']);
  const [management, setManagement] = useState<string[]>([]);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.desc);
      setTags(initialData.tags || []);
    } else {
      setName('');
      setDescription('');
      setTags([]);
      setVisibility(['全企业']);
      setManagement([]);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleAction = () => {
    const data: KbData = {
      id: initialData?.id,
      name,
      description,
      tags,
      visibility,
      management
    };

    if (initialData && onSave) {
      onSave(data);
    } else if (onCreate) {
      onCreate(data);
    }
    onClose();
  };

  const addTag = () => {
    if (tagInput && tags.length < 10 && tagInput.length <= 20) {
      setTags([...tags, tagInput]);
      setTagInput('');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-[680px] max-h-[95vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col font-display">
        {/* Header - Tightened */}
        <div className="px-8 py-4 flex items-center justify-between shrink-0 border-b border-slate-50">
          <h3 className="text-[18px] font-bold text-slate-900">新建知识库</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>close</span>
          </button>
        </div>
        
        {/* Content - Compact spacing */}
        <div className="flex-1 overflow-y-auto px-8 py-5 space-y-4.5 scroll-smooth">
          {/* Name Field */}
          <div>
            <label className="block text-[13px] font-bold text-slate-900 mb-1.5">
              <span className="text-red-500 mr-1">*</span>知识库名称
            </label>
            <input 
              type="text" 
              className="w-full border border-slate-200 rounded-lg px-4 py-2 text-sm focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-slate-300"
              placeholder="请输入知识库名称"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Description Field */}
          <div>
            <label className="block text-[13px] font-bold text-slate-900 mb-1.5">知识库描述</label>
            <div className="relative">
              <textarea 
                className="w-full border border-slate-200 rounded-lg px-4 py-2 text-sm focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-slate-300 min-h-[120px] resize-none"
                placeholder="请输入知识库描述"
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className="absolute -bottom-5 right-0 text-[11px] text-slate-400">
                {description.length} / 500
              </div>
            </div>
          </div>

          {/* Tags Field */}
          <div className="pt-1">
            <label className="block text-[13px] font-bold text-slate-900 mb-1.5">标签</label>
            <div className="flex items-stretch border border-slate-200 rounded-lg overflow-hidden focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all">
              <input 
                type="text" 
                className="flex-1 border-none px-4 py-2 text-sm focus:ring-0 outline-none placeholder:text-slate-300"
                placeholder="添加标签"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTag()}
              />
              <button 
                onClick={addTag}
                className="px-5 py-2 bg-white border-l border-slate-100 text-primary rounded-r-lg text-sm flex items-center gap-1 hover:bg-blue-50 transition-colors whitespace-nowrap font-medium"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add</span>
                <span>添加标签</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-normal italic">每个标签最多20个字符，最多添加10个标签</p>
            <div className="flex flex-wrap gap-1.5 mt-2 min-h-[24px]">
              {tags.map((t, i) => (
                <span key={i} className="px-2 py-0.5 bg-slate-50 text-slate-600 rounded-md text-[11px] flex items-center gap-1 font-medium border border-slate-200">
                  {t}
                  <button onClick={() => setTags(tags.filter((_, idx) => idx !== i))} className="hover:text-red-500 flex items-center">
                    <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>close</span>
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Visibility Scope Field */}
          <div className="pt-1">
            <label className="block text-[13px] font-bold text-slate-900 mb-1.5">可见范围 (学员端)</label>
            <div className="relative group">
              <div className="w-full border border-slate-200 rounded-lg px-2 py-1.5 flex flex-wrap gap-2 items-center bg-white min-h-[40px] cursor-pointer hover:border-slate-300">
                {visibility.map((v, i) => (
                  <span key={i} className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-slate-100 text-slate-700 text-xs rounded font-medium">
                    {v}
                    <button onClick={() => setVisibility(visibility.filter((_, idx) => idx !== i))} className="hover:text-slate-900 flex items-center">
                      <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>close</span>
                    </button>
                  </span>
                ))}
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-slate-600">expand_more</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 leading-tight">选择哪些学员/部门可以在学员端看到此知识库</p>
            {visibility.includes('全企业') && (
              <div className="mt-1.5">
                <span className="px-2 py-0.5 bg-green-50 text-green-600 text-[10px] rounded font-bold border border-green-100">全企业可见</span>
              </div>
            )}
          </div>

          {/* Management Scope Field */}
          <div className="pt-1">
            <label className="block text-[13px] font-bold text-slate-900 mb-1.5">管理范围</label>
            <div className="relative group">
              <div className="w-full border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-300 bg-white flex items-center justify-between min-h-[40px] cursor-pointer hover:border-slate-300 transition-colors">
                <span>请选择协管理员</span>
                <span className="material-symbols-outlined text-slate-400 group-hover:text-slate-600">expand_more</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 leading-tight">选择哪些部门/人员可以协同管理此知识库</p>
          </div>
        </div>

        {/* Footer - Tightened */}
        <div className="px-8 py-4 flex justify-end gap-3 shrink-0 border-t border-slate-50 bg-slate-50/30">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-white border border-slate-200 text-slate-900 rounded-lg text-sm hover:bg-slate-50 transition-colors font-medium min-w-[90px]"
          >
            取消
          </button>
          <button 
            className="px-6 py-2 bg-black text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors shadow-sm min-w-[90px]"
            onClick={handleAction}
          >
            创建
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateKbModal;