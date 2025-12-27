import React from 'react';

const MenuItem = ({ 
  icon, 
  title, 
  active = false, 
  expanded = false, 
  hasSub = false, 
  isSubItem = false,
  onClick
}: { 
  icon?: string; 
  title: string; 
  active?: boolean; 
  expanded?: boolean; 
  hasSub?: boolean;
  isSubItem?: boolean;
  onClick?: () => void;
}) => {
  // Base classes for the item container
  const baseClasses = "flex items-center w-full px-3 py-2.5 text-sm font-medium transition-colors rounded-md group relative";
  
  // Dynamic classes based on state
  const stateClasses = active 
    ? "text-primary bg-blue-50/50" // Active parent
    : isSubItem && active 
      ? "text-slate-900 bg-slate-100" // Active sub-item (gray background)
      : isSubItem 
        ? "text-slate-500 hover:text-slate-900 hover:bg-slate-50" // Inactive sub-item
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"; // Inactive parent

  return (
    <button className={`${baseClasses} ${stateClasses}`} onClick={onClick}>
      {/* Icon (only for top level) */}
      {icon && (
        <span className={`material-symbols-outlined mr-3 ${active ? 'text-primary' : 'text-slate-400 group-hover:text-slate-600'}`} style={{ fontSize: '20px' }}>
          {icon}
        </span>
      )}
      
      {/* Indentation for sub items without icons to align with text */}
      {isSubItem && !icon && <span className="w-8"></span>}

      <span className="flex-1 text-left">{title}</span>

      {/* Chevron Arrows */}
      {hasSub && (
        <span className={`material-symbols-outlined ml-auto transition-transform ${expanded ? 'rotate-180' : ''} ${active ? 'text-primary' : 'text-slate-400'}`} style={{ fontSize: '18px' }}>
          expand_more
        </span>
      )}
    </button>
  );
};

interface SidebarProps {
  currentView?: 'list' | 'workspace' | 'all_scenarios' | 'client_link';
  onNavigate?: (view: 'list' | 'all_scenarios' | 'client_link') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate }) => {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-full shrink-0 hidden md:flex z-20">
      {/* Logo Area */}
      <div className="h-16 flex items-center px-5 border-b border-slate-100 shrink-0">
        <div className="size-8 bg-emerald-500 rounded flex items-center justify-center mr-3 text-white shadow-sm shadow-emerald-200">
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>school</span>
        </div>
        <span className="text-lg font-bold text-slate-800 tracking-tight">授客AI</span>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        
        {/* Top Level Items */}
        <MenuItem icon="school" title="AI教练" hasSub />
        <MenuItem icon="settings" title="系统管理" hasSub />
        <MenuItem icon="smart_toy" title="AI助手" hasSub />
        <MenuItem icon="extension" title="Agent平台" hasSub />
        
        {/* Active Section: Super Admin */}
        <div className="pt-2 pb-1">
          <MenuItem icon="admin_panel_settings" title="超管" active expanded hasSub />
          
          {/* Submenu for Super Admin */}
          <div className="mt-1 space-y-0.5 relative">
             {/* Decorational line for submenu hierarchy if desired, but sticking to clean list for now as per image */}
            <MenuItem title="企业管理" isSubItem />
            <MenuItem title="用户管理" isSubItem />
            <MenuItem title="菜单管理" isSubItem />
            <MenuItem title="角色管理" isSubItem />
            <MenuItem title="权限管理" isSubItem />
            <MenuItem title="AI消耗记录" isSubItem />
            <MenuItem title="大模型管理" isSubItem hasSub />
            <MenuItem title="系统资源设置" isSubItem hasSub />
            <MenuItem 
              title="实施需求" 
              isSubItem 
              active={currentView === 'list'}
              onClick={() => onNavigate?.('list')}
            />
            <MenuItem 
              title="客户链接页" 
              isSubItem 
              active={currentView === 'client_link'} 
              onClick={() => onNavigate?.('client_link')}
            />
          </div>
        </div>

      </div>

      {/* Collapse Toggle (Visual approximation) */}
      <div className="absolute top-1/2 -right-3 size-6 bg-white border border-slate-200 rounded-full flex items-center justify-center cursor-pointer shadow-sm text-slate-400 hover:text-primary hover:border-primary transition-colors z-10">
         <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>chevron_left</span>
      </div>
    </aside>
  );
};

export default Sidebar;