export enum RequestStatus {
  PendingAuth = 'pending_auth',
  PendingImpl = 'pending_impl',
  Implementing = 'implementing',
  Delivered = 'delivered'
}

export interface FileItem {
  name: string;
  size: string;
  type: 'pdf' | 'doc' | 'mp3';
}

export interface Company {
  id: number;
  name: string;
  initial: string;
  initialBgColor: string; // Tailwind class
  initialTextColor: string; // Tailwind class
  initialBorderColor: string; // Tailwind class
  contactName: string;
  phoneNumber: string;
  region: string;
  teamSize: string;
  status: RequestStatus;
  authLink?: string;
  createTime: string;
  files: FileItem[];
}

export interface Scenario {
  id: number;
  title: string;
  coverGradient: string; // Tailwind gradient class
  icon: string; // Material symbol
  isOfficial: boolean;
  companyId?: number; // If belonging to a specific company
  author: string;
  updatedAt: string;
  tag?: string; // e.g. "Scenario Simulation", "Template"
  status?: 'published' | 'draft';
}

export interface KnowledgeBase {
  id: string;
  name: string;
  type: string;
  desc: string;
  docCount?: number;
  tags?: string[];
}