import React from 'react';
import { RequestStatus, Company } from '../types';

interface ActionsProps {
  status: RequestStatus;
  item: Company;
  onInvite: (item: Company) => void;
  onImplement: (id: number) => void;
  onDeliver: (item: Company) => void;
  onViewDetails: (item: Company) => void;
}

const Actions: React.FC<ActionsProps> = ({ status, item, onInvite, onImplement, onDeliver, onViewDetails }) => {
  return (
    <div className="flex items-center justify-end gap-3">
      <button 
        onClick={() => onInvite(item)}
        className="text-primary hover:text-primary-dark font-medium transition-colors"
      >
        邀请上传资料
      </button>
      <button 
        onClick={() => onImplement(item.id)}
        className="text-primary hover:text-primary-dark font-medium transition-colors"
      >
        去实施
      </button>
    </div>
  );
};

export default Actions;