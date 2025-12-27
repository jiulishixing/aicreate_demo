import React, { useEffect, useState, useRef, useMemo } from 'react';
import Toast from './Toast';
import Modal from './Modal';
import { MOCK_KNOWLEDGE_BASES } from '../constants';
import CreateKbModal from './CreateKbModal';

interface Message {
  role: 'user' | 'ai';
  content: string;
  linkedFiles?: string[];
}

interface SmartCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = [
  { id: 1, name: '基础信息' },
  { id: 2, name: 'AI角色' },
  { id: 3, name: '流程设置' },
  { id: 4, name: '评分标准' },
  { id: 5, name: '教练设置' },
];

const MOCK_FILES_BY_KB: Record<string, string[]> = {
  'kb1': ['通用销售技巧.pdf', '标准化话术模板.doc', '转化率提升策略.pdf', '客户分层管理.xlsx'],
  'kb2': ['产品功能参数表.pdf', '核心竞争力分析.doc', '常见Q&A汇总.doc', '竞品对比分析.pdf'],
  'kb3': ['行为心理学入门.pdf', '成瘾机制研究.doc'],
  'kb4': ['认知偏差手册.pdf', '决策科学实践.doc', '逻辑判断训练.pdf'],
  'kb5': ['企点培训SOP.pdf', '新员工入职手册.pdf', '获客全流程SOP.doc', '转化路径优化.pdf'],
  'kb6': ['营销心理学进阶.pdf', '稀缺性实验报告.doc'],
};

const SmartCreateModal: React.FC<SmartCreateModalProps> = ({ isOpen, onClose }) => {
  const [showKnowledgeBase, setShowKnowledgeBase] = useState(false);
  const [showChatKbPanel, setShowChatKbPanel] = useState(false);
  const [isCreateKbModalOpen, setIsCreateKbModalOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [hoveredKbId, setHoveredKbId] = useState<string | null>(null);
  const [toast, setToast] = useState<{message: string, type?: 'success' | 'error'} | null>(null);

  const [kbSearch, setKbSearch] = useState('');
  const [language, setLanguage] = useState('English');
  const [maxDuration, setMaxDuration] = useState('60分钟');
  const [minDuration, setMinDuration] = useState('5分钟');

  const [activeFilterDropdown, setActiveFilterDropdown] = useState<string | null>(null);

  const [chatMode, setChatMode] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const kbPanelRef = useRef<HTMLDivElement>(null);
  const kbTriggerRef = useRef<HTMLButtonElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setShowKnowledgeBase(false);
      setShowChatKbPanel(false);
      setSelectedFiles([]);
      setChatMode(false);
      setInputValue('');
      setMessages([]);
      setIsAiThinking(false);
      setLanguage('English');
      setKbSearch('');
      setHoveredKbId(null);
      setMaxDuration('60分钟');
      setMinDuration('5分钟');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showChatKbPanel && 
        kbPanelRef.current && 
        !kbPanelRef.current.contains(event.target as Node) &&
        kbTriggerRef.current &&
        !kbTriggerRef.current.contains(event.target as Node)
      ) {
        setShowChatKbPanel(false);
      }
      if (activeFilterDropdown && filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setActiveFilterDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showChatKbPanel, activeFilterDropdown]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isAiThinking, chatMode]);

  const toggleFile = (fileName: string) => {
    if (selectedFiles.includes(fileName)) {
      setSelectedFiles(prev => prev.filter(f => f !== fileName));
    } else {
      setSelectedFiles(prev => [...prev, fileName]);
    }
  };

  const handleNewKb = () => {
    setIsCreateKbModalOpen(true);
    setShowChatKbPanel(false);
  };

  const handleStartChat = () => {
    if (!inputValue.trim()) {
        setToast({ message: '请输入场景描述', type: 'error' });
        return;
    }
    const currentSelectedFiles = [...selectedFiles];
    setMessages([{ role: 'user', content: inputValue, linkedFiles: currentSelectedFiles }]);
    setChatMode(true);
    setInputValue(''); 
    setSelectedFiles([]); 
    setIsAiThinking(true);
    setTimeout(() => {
        setIsAiThinking(false);
        setMessages(prev => [...prev, { role: 'ai', content: '好的，我已经收到您的请求并关联了相关文件。正在为您规划场景结构...' }]);
    }, 1500);
  };

  const handleSendMessage = () => {
      if (!inputValue.trim()) return;
      const currentSelectedFiles = [...selectedFiles];
      setMessages(prev => [...prev, { role: 'user', content: inputValue, linkedFiles: currentSelectedFiles }]);
      setInputValue('');
      setSelectedFiles([]); 
      setIsAiThinking(true);
      setTimeout(() => {
          setIsAiThinking(false);
          setMessages(prev => [...prev, { role: 'ai', content: '明白了。根据您新提供的资料，我正在调整训练脚本的语气和关键知识点。' }]);
      }, 1500);
  };

  const filteredKbs = useMemo(() => {
    const term = kbSearch.toLowerCase();
    if (!term) return MOCK_KNOWLEDGE_BASES;

    return MOCK_KNOWLEDGE_BASES.filter(kb => {
      const kbMatch = kb.name.toLowerCase().includes(term);
      const filesMatch = (MOCK_FILES_BY_KB[kb.id] || []).some(f => f.toLowerCase().includes(term));
      return kbMatch || filesMatch;
    });
  }, [kbSearch]);

  if (!isOpen) return null;

  const renderKbSelectorPanel = () => {
    const activeKbFiles = hoveredKbId ? (MOCK_FILES_BY_KB[hoveredKbId] || []) : [];
    const term = kbSearch.toLowerCase();
    const filteredFiles = activeKbFiles.filter(f => !term || f.toLowerCase().includes(term));

    return (
      <div 
        ref={kbPanelRef}
        className="absolute bottom-full left-0 mb-3 flex bg-white rounded-[24px] shadow-[0_32px_80px_-16px_rgba(0,0,0,0.3)] border border-slate-200 overflow-hidden z-[60] animate-in fade-in slide-in-from-bottom-2 duration-200 font-display text-left"
        style={{ width: hoveredKbId ? '680px' : '340px', transition: 'width 0.2s ease-out' }}
      >
        {/* Left Pane: Knowledge Bases */}
        <div className="w-[340px] flex flex-col border-r border-slate-100 shrink-0 bg-white">
          <div className="p-4 border-b border-slate-50">
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
              <input 
                type="text" 
                autoFocus
                placeholder="搜索知识库或文件名"
                className="w-full bg-slate-50 border-transparent border focus:bg-white focus:border-primary/20 focus:ring-0 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-all shadow-inner"
                value={kbSearch}
                onChange={(e) => setKbSearch(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex-1 max-h-[420px] overflow-y-auto py-2 scroll-smooth">
            {filteredKbs.length > 0 ? (
              filteredKbs.map((kb) => (
                <div 
                  key={kb.id}
                  onMouseEnter={() => setHoveredKbId(kb.id)}
                  className={`px-4 py-3.5 flex items-center gap-3 cursor-pointer transition-all group relative ${hoveredKbId === kb.id ? 'bg-blue-50/60' : 'hover:bg-slate-50'}`}
                >
                  <div className={`mt-0.5 shrink-0 transition-colors ${hoveredKbId === kb.id ? 'text-primary' : 'text-slate-400 group-hover:text-primary/70'}`}>
                    <span className="material-symbols-outlined text-[22px]">description</span>
                  </div>
                  <div className="flex-1 min-w-0 pr-4">
                    <div className={`text-sm font-bold truncate transition-colors ${hoveredKbId === kb.id ? 'text-primary' : 'text-slate-800 group-hover:text-primary/80'}`}>{kb.name}</div>
                  </div>
                  <span className={`material-symbols-outlined text-[18px] transition-all ${hoveredKbId === kb.id ? 'text-primary translate-x-1' : 'text-slate-300'}`}>chevron_right</span>
                </div>
              ))
            ) : (
              <div className="py-16 text-center text-slate-400 text-sm italic font-medium">无搜索结果</div>
            )}
          </div>

          <div className="p-4 border-t border-slate-50 bg-slate-50/30">
            <button onClick={handleNewKb} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 hover:text-primary hover:border-primary/40 hover:shadow-sm rounded-xl transition-all text-sm font-bold">
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add_circle</span>
              <span>新建知识库</span>
            </button>
          </div>
        </div>

        {/* Right Pane: Files Selection */}
        {hoveredKbId && (
          <div className="flex-1 flex flex-col bg-slate-50/40 animate-in fade-in slide-in-from-left-2 duration-200 border-l border-slate-50">
            <div className="p-4 border-b border-white/50 flex items-center justify-between bg-white/20">
              <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">选择关联文件</span>
              <span className="text-[10px] bg-blue-500 text-white px-2.5 py-0.5 rounded-full font-black shadow-sm">
                {filteredFiles.length} 个文件
              </span>
            </div>
            
            <div className="flex-1 max-h-[420px] overflow-y-auto py-2 scroll-smooth px-2">
              {filteredFiles.length > 0 ? (
                filteredFiles.map((fileName) => {
                  const isSelected = selectedFiles.includes(fileName);
                  const isMatch = kbSearch && fileName.toLowerCase().includes(kbSearch.toLowerCase());
                  
                  return (
                    <div 
                      key={fileName}
                      onClick={() => toggleFile(fileName)}
                      className={`px-4 py-3 mb-1 flex items-center gap-3 cursor-pointer rounded-xl transition-all group ${isSelected ? 'bg-white shadow-sm ring-1 ring-primary/5' : 'hover:bg-white/60 hover:shadow-sm'}`}
                    >
                      <div className={`size-5 rounded-md border-2 flex items-center justify-center transition-all ${isSelected ? 'bg-primary border-primary' : 'bg-white border-slate-200 group-hover:border-primary/50'}`}>
                        {isSelected && <span className="material-symbols-outlined text-white text-[14px] font-black">check</span>}
                      </div>
                      <span className={`text-sm flex-1 truncate transition-colors ${isSelected ? 'text-primary font-bold' : 'text-slate-600 group-hover:text-slate-900'} ${isMatch ? 'bg-yellow-50 rounded-sm' : ''}`}>
                        {fileName}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="py-20 text-center text-slate-400 text-xs font-medium">该目录下暂无匹配文件</div>
              )}
            </div>

            {/* Entry point for uploading files */}
            <div className="p-4 border-t border-white/40 bg-white/10">
              <label className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white/80 border border-slate-200 border-dashed text-slate-500 hover:text-primary hover:border-primary/50 hover:bg-white rounded-xl cursor-pointer transition-all text-sm font-bold shadow-sm group">
                <input type="file" multiple className="hidden" />
                <span className="material-symbols-outlined group-hover:scale-110 transition-transform" style={{ fontSize: '20px' }}>upload_file</span>
                <span>上传本地文件</span>
              </label>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderInputArea = () => {
    if (!chatMode) {
        return (
            <div className="w-full max-w-4xl mx-auto flex flex-col font-display animate-in slide-in-from-bottom-4 duration-500 relative z-10">
                <div className="bg-primary p-3 rounded-2xl border-2 border-white/80 shadow-[0_32px_64px_-16px_rgba(22,119,255,0.25)] relative">
                    <div className="flex flex-wrap items-center gap-2 mb-3 px-1 pt-1" ref={filterRef}>
                        {[
                            { id: 'lang', label: '语言', value: language, setter: setLanguage, options: ['简体中文', 'English', '日本語'] },
                            { id: 'max', label: '最大训练时长', value: maxDuration, setter: setMaxDuration, options: ['10分钟', '30分钟', '60分钟', '90分钟'] },
                            { id: 'min', label: '最小训练时长', value: minDuration, setter: setMinDuration, options: ['1分钟', '5分钟', '10分钟', '15分钟'] }
                        ].map((item, i) => (
                            <div key={item.id} className="relative">
                                <button 
                                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[12px] border transition-all font-medium group shadow-sm ${activeFilterDropdown === item.id ? 'border-primary ring-1 ring-primary/20' : 'border-transparent hover:border-slate-200'}`}
                                    onClick={() => setActiveFilterDropdown(activeFilterDropdown === item.id ? null : item.id)}
                                >
                                    <span className="text-slate-400 font-medium">{item.label}</span>
                                    <span className="text-primary font-bold">{item.value}</span>
                                    <span className={`material-symbols-outlined text-slate-400 text-[16px] transition-transform ${activeFilterDropdown === item.id ? 'rotate-180' : 'group-hover:translate-y-0.5'}`}>expand_more</span>
                                </button>
                                
                                {activeFilterDropdown === item.id && (
                                    <div className="absolute top-full left-0 mt-2 py-2 bg-white rounded-xl shadow-xl border border-slate-100 min-w-[140px] z-[70] animate-in fade-in zoom-in-95 duration-150">
                                        {item.options.map((opt) => (
                                            <button 
                                                key={opt}
                                                onClick={() => {
                                                    item.setter(opt);
                                                    setActiveFilterDropdown(null);
                                                }}
                                                className={`w-full text-left px-4 py-2 text-xs font-medium hover:bg-slate-50 transition-colors ${item.value === opt ? 'text-primary bg-blue-50/50' : 'text-slate-600'}`}
                                            >
                                                {opt}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm flex flex-col w-full transition-all focus-within:ring-2 focus-within:ring-white/30">
                        {selectedFiles.length > 0 && (
                            <div className="flex flex-wrap gap-2 px-5 pt-4 pb-3">
                                {selectedFiles.map(file => (
                                    <div key={file} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 border border-blue-100 rounded-lg text-[12px] font-bold text-primary animate-in zoom-in duration-200 shadow-sm">
                                        <span className="material-symbols-outlined text-[16px]">description</span>
                                        <span className="truncate max-w-[140px]">{file}</span>
                                        <button onClick={() => toggleFile(file)} className="hover:text-red-500 ml-1">
                                            <span className="material-symbols-outlined text-[14px]">close</span>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                        
                        {selectedFiles.length > 0 && <div className="mx-5 border-t border-slate-100"></div>}

                        <div className="relative min-h-[160px] flex flex-col">
                            <textarea 
                                className="w-full flex-1 resize-none border-none focus:ring-0 px-6 py-6 text-slate-800 placeholder:text-slate-300 text-lg font-medium leading-relaxed bg-transparent"
                                placeholder="描述您想生成的内容..."
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleStartChat();
                                    }
                                }}
                            />

                            <div className="flex items-center justify-between px-5 pb-5 shrink-0 relative bg-white rounded-b-2xl">
                                <div className="relative">
                                     <button 
                                        ref={kbTriggerRef}
                                        onClick={() => setShowChatKbPanel(!showChatKbPanel)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50/50 border border-blue-100 text-primary hover:bg-blue-100 transition-all font-medium text-[12px] group"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">public</span>
                                        <span>{selectedFiles.length > 0 ? `${selectedFiles.length}个关联文件` : '知识库'}</span>
                                        <span className="material-symbols-outlined text-primary/60 text-[16px] group-hover:text-primary">expand_more</span>
                                    </button>

                                    {showChatKbPanel && renderKbSelectorPanel()}
                                </div>

                                <button 
                                    onClick={handleStartChat}
                                    className={`size-10 rounded-xl flex items-center justify-center transition-all ${
                                        inputValue.trim() 
                                        ? 'bg-slate-100 text-slate-300 hover:bg-slate-200 hover:text-slate-600 shadow-sm active:scale-95' 
                                        : 'bg-slate-50 text-slate-200'
                                    }`}
                                >
                                    <span className="material-symbols-outlined rotate-[-45deg] translate-x-0.5 -translate-y-0.5" style={{fontSize: '22px'}}>send</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-4xl mx-auto flex flex-col font-display animate-in slide-in-from-bottom-4 duration-500">
            <div className={`relative border border-slate-200 rounded-2xl shadow-sm focus-within:ring-1 focus-within:ring-primary/30 focus-within:border-primary transition-all bg-white min-h-[120px] flex flex-col w-full`}>
                {selectedFiles.length > 0 && (
                    <div className="flex items-center gap-2 px-4 pt-3 pb-3 flex-wrap rounded-t-2xl">
                        {selectedFiles.map(file => (
                            <div key={file} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 border border-blue-100 rounded-lg text-[12px] font-bold text-primary animate-in zoom-in duration-200 shadow-sm">
                                <span className="material-symbols-outlined text-[16px]">description</span>
                                <span className="truncate max-w-[120px]">{file}</span>
                                <button onClick={() => toggleFile(file)} className="hover:text-red-500 ml-1">
                                    <span className="material-symbols-outlined text-[14px]">close</span>
                                </button>
                            </div>
                        ))}
                    </div>
                )}
                
                {selectedFiles.length > 0 && <div className="mx-4 border-t border-slate-100"></div>}

                <textarea 
                    className="w-full flex-1 resize-none border-none focus:ring-0 px-4 py-4 text-slate-800 placeholder:text-slate-300 text-lg font-medium leading-relaxed rounded-2xl bg-transparent"
                    placeholder="描述您想生成的内容..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                        }
                    }}
                />

                <div className="flex items-center justify-between px-3 py-2 shrink-0 relative bg-white rounded-b-2xl">
                    <div className="relative">
                         <button 
                            ref={kbTriggerRef}
                            onClick={() => setShowChatKbPanel(!showChatKbPanel)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50/50 border border-blue-100 text-primary hover:bg-blue-100 transition-all font-medium text-[12px] group"
                        >
                            <span className="material-symbols-outlined text-[18px]">public</span>
                            <span>{selectedFiles.length > 0 ? `${selectedFiles.length}个关联文件` : '知识库'}</span>
                            <span className="material-symbols-outlined text-primary/60 text-[16px] group-hover:text-primary">expand_more</span>
                        </button>

                        {showChatKbPanel && renderKbSelectorPanel()}
                    </div>

                    <button 
                        onClick={handleSendMessage}
                        className={`size-10 rounded-xl flex items-center justify-center transition-all ${
                            inputValue.trim() 
                            ? 'bg-primary text-white hover:bg-primary-dark shadow-md active:scale-95' 
                            : 'bg-slate-100 text-slate-300'
                        }`}
                    >
                        <span className="material-symbols-outlined rotate-[-45deg] translate-x-0.5 -translate-y-0.5" style={{fontSize: '22px'}}>send</span>
                    </button>
                </div>
            </div>
        </div>
    );
  };

  return (
    <div className="absolute inset-0 z-[40] flex flex-col bg-[#F8FAFC] font-display animate-in slide-in-from-bottom-5 fade-in duration-300">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <CreateKbModal isOpen={isCreateKbModalOpen} onClose={() => setIsCreateKbModalOpen(false)} />
      
      <div className="flex-1 flex flex-col overflow-hidden w-full h-full bg-[#F4F7FE]">
        
        {/* Navigation Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 shrink-0 flex items-center justify-between shadow-sm z-10">
             <div className="flex flex-col gap-1">
                <nav className="flex items-center text-sm text-slate-500">
                  <button onClick={onClose} className="hover:text-primary transition-colors flex items-center gap-1 group">
                    <span className="material-symbols-outlined text-slate-400 group-hover:text-primary transition-colors" style={{ fontSize: '18px' }}>arrow_back</span>
                    <span>返回场景管理</span>
                  </button>
                  <span className="mx-2 text-slate-300">/</span>
                  <span className="text-slate-900 font-medium">智能创建助手</span>
                </nav>
                <div className="flex items-center gap-2 mt-1">
                    <div className="size-6 bg-blue-50 rounded flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>smart_toy</span>
                    </div>
                    <h1 className="text-lg font-bold text-slate-900">智能创建助手 V2</h1>
                </div>
             </div>
        </div>
        
        {!chatMode ? (
            <div className="flex-1 flex flex-col items-center justify-start pt-[8vh] p-8 relative overflow-y-auto bg-[#F4F7FE] font-display">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-100/40 rounded-full blur-[120px] pointer-events-none"></div>
                <div className="relative z-10 flex flex-col items-center w-full max-w-5xl">
                    <div className="flex flex-col items-center mb-10">
                        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-blue-100 text-primary text-xs font-bold rounded-full mb-8 shadow-sm shadow-blue-100">
                            <span className="material-symbols-outlined animate-pulse" style={{ fontSize: '14px' }}>auto_awesome</span>
                            <span>AI · 场景搭建助手</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-primary mb-6 tracking-tight text-center leading-tight">你好，我是你的场景搭建助手</h2>
                        <p className="text-slate-500 text-lg mb-8 leading-relaxed max-w-2xl mx-auto text-center">只需描述你想要打造的培训或对话场景，我会为你补全结构、设计角色和流程，让创作像对话一样轻松。</p>
                    </div>
                    
                    {renderInputArea()}

                    {showKnowledgeBase && (
                        <div className="w-full max-w-3xl mt-6 animate-in slide-in-from-top-4 fade-in duration-300">
                            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-bold text-slate-800 text-sm">推荐知识库</h3>
                                    <button onClick={() => setShowKnowledgeBase(false)} className="text-slate-400 hover:text-slate-600 text-sm flex items-center gap-1 transition-colors">
                                        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>close</span>
                                        关闭
                                    </button>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                                    {MOCK_KNOWLEDGE_BASES.map((kb, i) => (
                                        <div 
                                            key={i} 
                                            onClick={() => setHoveredKbId(kb.id)}
                                            className={`group rounded-xl border transition-all duration-200 cursor-pointer h-24 flex flex-col items-center justify-center gap-2 relative overflow-hidden ${hoveredKbId === kb.id ? 'bg-blue-50 border-primary shadow-sm' : 'bg-white border-slate-200 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5'}`}
                                        >
                                            <div className={`absolute inset-0 transition-colors ${hoveredKbId === kb.id ? 'bg-blue-50' : 'bg-gradient-to-br from-slate-50 to-white group-hover:from-blue-50/50 group-hover:to-white'}`}></div>
                                            <div className={`size-8 rounded-full flex items-center justify-center transition-colors z-10 ${hoveredKbId === kb.id ? 'bg-white text-primary' : 'bg-slate-100 text-slate-500 group-hover:bg-blue-100 group-hover:text-primary'}`}>
                                                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>description</span>
                                            </div>
                                            <span className={`font-medium text-[10px] z-10 text-center px-1 transition-colors truncate w-full ${hoveredKbId === kb.id ? 'text-primary' : 'text-slate-700 group-hover:text-slate-900'}`}>{kb.name}</span>
                                        </div>
                                    ))}
                                    <div onClick={() => setIsCreateKbModalOpen(true)} className="group bg-slate-50 rounded-xl border border-dashed border-slate-300 hover:border-primary hover:bg-blue-50/30 transition-all duration-300 cursor-pointer h-24 flex flex-col items-center justify-center gap-2">
                                        <div className="size-8 rounded-full bg-white border border-slate-200 group-hover:border-primary/30 flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors">
                                            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add</span>
                                        </div>
                                        <span className="text-slate-500 font-medium text-xs group-hover:text-primary">新建知识库</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        ) : (
            <div className="flex-1 flex flex-col h-full w-full bg-[#F4F7FE] overflow-hidden font-display">
                <div className="bg-white border-b border-slate-200 px-8 py-4 shrink-0">
                    <div className="flex items-center justify-between relative px-2 max-w-4xl mx-auto">
                        <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-slate-100 -z-10 -translate-y-1/2"></div>
                        {STEPS.map((step) => {
                            const isActive = step.id === 1;
                            return (
                                <div key={step.id} className="flex items-center gap-2 bg-white px-2">
                                    <div className={`size-6 rounded-full flex items-center justify-center text-[11px] font-bold border transition-colors ${isActive ? 'bg-primary text-white border-primary shadow-sm shadow-primary/20' : 'bg-slate-50 text-slate-300 border-slate-200'}`}>{step.id}</div>
                                    <span className={`text-[13px] font-bold ${isActive ? 'text-primary' : 'text-slate-400'}`}>{step.name}</span>
                                </div>
                            )
                        })}
                    </div>
                </div>

                <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-4xl mx-auto space-y-8">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                                {msg.role === 'user' ? (
                                    <div className="flex flex-col items-end max-w-[85%] group">
                                        {msg.linkedFiles && msg.linkedFiles.length > 0 && (
                                            <div className="flex flex-wrap gap-2 justify-end mb-3">
                                                {msg.linkedFiles.map((fileName, kIdx) => (
                                                    <div key={kIdx} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-100 rounded-lg shadow-sm text-[12px] font-bold text-slate-600 hover:border-primary/20 transition-all group/kb">
                                                        <span className="material-symbols-outlined text-slate-400 group-hover/kb:text-primary transition-colors" style={{ fontSize: '18px' }}>description</span>
                                                        <span className="truncate max-w-[160px]">{fileName}</span>
                                                        <span className="material-symbols-outlined text-slate-300 text-[14px] group-hover/kb:text-primary transition-colors">north_east</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        <div className="bg-primary text-white px-5 py-3 rounded-2xl rounded-tr-sm shadow-lg shadow-primary/10 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                                            {msg.content}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-white text-slate-800 px-5 py-3 rounded-2xl rounded-tl-sm shadow-sm border border-slate-100 max-w-[80%] text-sm leading-relaxed font-medium">
                                        {msg.content}
                                    </div>
                                )}
                            </div>
                        ))}
                        {isAiThinking && (
                            <div className="flex justify-start animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm border border-slate-100 flex items-center gap-3 w-fit font-display">
                                    <div className="animate-pulse flex items-center gap-2">
                                        <div className="size-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                                        <div className="size-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                        <div className="size-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                                        <span className="text-sm text-slate-900 font-bold ml-1">AI 正在响应</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white border-t border-slate-100 p-6 shrink-0 pb-8 relative">
                    <div className="max-w-4xl mx-auto">
                        {renderInputArea()}
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default SmartCreateModal;