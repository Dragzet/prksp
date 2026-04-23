export type RepairStatus = 'new' | 'in_progress' | 'waiting_parts' | 'done' | 'canceled';
export type RepairPriority = 'low' | 'medium' | 'high' | 'critical';

export interface RepairRequest {
  id: string;
  title: string;
  description: string;
  equipment_name: string;
  equipment_serial: string;
  status: RepairStatus;
  priority: RepairPriority;
  assigned_to: string;
  requester_name: string;
  requester_contact: string;
  notes: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export type RepairRequestInsert = Omit<RepairRequest, 'id' | 'created_at' | 'updated_at' | 'completed_at'>;

export interface StatusConfig {
  label: string;
  color: string;
  bg: string;
  border: string;
  dot: string;
}

export interface PriorityConfig {
  label: string;
  color: string;
  bg: string;
  border: string;
}

export interface FilterState {
  status: RepairStatus | 'all';
  priority: RepairPriority | 'all';
  search: string;
}

export type Page = 'dashboard' | 'requests';
