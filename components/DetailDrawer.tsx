import React from 'react';
import Drawer from './Drawer';
import { Company, RequestStatus } from '../types';
import StatusBadge from './StatusBadge';

interface DetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  item: Company | null;
}

const DetailDrawer: React.FC<DetailDrawerProps> = ({ isOpen, onClose, item }) => {
  if (!item) return null;

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="请求详情">
      <div className="space-y-6">
        {/* Basic Info Section */}
        <section>
          <div className="flex items-center gap-3 mb-4">
             <div className={`size-12 rounded-lg flex items-center justify-center font-bold text-lg border ${item.initialBgColor} ${item.initialTextColor} ${item.initialBorderColor}`}>
                {item.initial}
             </div>
             <div>
               <h4 className="font-bold text-slate-900 text-lg">{item.name}</h4>
               <p className="text-xs text-slate-500 mt-0.5">创建时间: {item.createTime}</p>
             </div>
          </div>
          
          <div className="bg-slate-50 rounded-lg p-4 space-y-3 border border-slate-100">
             <div className="flex justify-between text-sm">
                <span className="text-slate-500">当前状态</span>
                <StatusBadge status={item.status} />
             </div>
             <div className="flex justify-between text-sm">
                <span className="text-slate-500">联系人</span>
                <span className="text-slate-900 font-medium">{item.contactName}</span>
             </div>
             <div className="flex justify-between text-sm">
                <span className="text-slate-500">手机号</span>
                <span className="text-slate-900 font-mono">{item.phoneNumber}</span>
             </div>
             <div className="flex justify-between text-sm">
                <span className="text-slate-500">所在地区</span>
                <span className="text-slate-900">{item.region}</span>
             </div>
             <div className="flex justify-between text-sm">
                <span className="text-slate-500">团队规模</span>
                <span className="text-slate-900">{item.teamSize}</span>
             </div>
          </div>
        </section>

        {/* Files Section */}
        <section>
          <h5 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" style={{ fontSize: '20px' }}>folder_open</span>
            资料列表
          </h5>
          
          {item.status === RequestStatus.PendingAuth ? (
            <div className="text-center py-8 bg-slate-50 rounded-lg border border-dashed border-slate-300">
               <span className="material-symbols-outlined text-slate-300 block mb-2" style={{ fontSize: '32px' }}>upload_file</span>
               <p className="text-sm text-slate-500">客户尚未上传资料</p>
            </div>
          ) : (
             <div className="space-y-2">
               {item.files.length > 0 ? item.files.map((file, idx) => (
                 <div key={idx} className="flex items-center p-3 border border-slate-200 rounded-lg hover:border-primary/50 hover:bg-slate-50 transition-colors group">
                    <div className="size-10 rounded bg-slate-100 flex items-center justify-center mr-3 text-slate-500 uppercase text-xs font-bold tracking-wider">
                       {file.type}
                    </div>
                    <div className="flex-1 min-w-0">
                       <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
                       <p className="text-xs text-slate-500">{file.size}</p>
                    </div>
                    <button className="text-slate-400 hover:text-primary transition-colors p-2">
                       <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>download</span>
                    </button>
                 </div>
               )) : (
                 <p className="text-sm text-slate-400 italic">暂无资料</p>
               )}
             </div>
          )}
        </section>
      </div>
    </Drawer>
  );
};

export default DetailDrawer;