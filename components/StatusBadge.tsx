import React from 'react';
import { RequestStatus } from '../types';

interface StatusBadgeProps {
  status: RequestStatus;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  switch (status) {
    case RequestStatus.PendingAuth:
      return null;
    case RequestStatus.PendingImpl:
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-primary border border-blue-100">
          <span className="size-1.5 rounded-full bg-primary mr-1.5"></span>
          待实施
        </span>
      );
    case RequestStatus.Implementing:
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-50 text-orange-600 border border-orange-100">
          <span className="material-symbols-outlined mr-1" style={{ fontSize: '14px' }}>sync</span>
          实施中
          <span className="material-symbols-outlined ml-1 text-orange-400" style={{ fontSize: '12px' }}>lock</span>
        </span>
      );
    case RequestStatus.Delivered:
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-600 border border-emerald-100">
          <span className="material-symbols-outlined mr-1" style={{ fontSize: '14px' }}>check_circle</span>
          已交付
        </span>
      );
    default:
      return null;
  }
};

export default StatusBadge;