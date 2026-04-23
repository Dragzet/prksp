import type { RepairRequest, RepairRequestInsert, RepairStatus, RepairPriority } from '../types';

export interface FetchParams {
  status?: RepairStatus | 'all';
  priority?: RepairPriority | 'all';
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface FetchResult {
  data: RepairRequest[];
  count: number;
}

const API_BASE = '/api/v1';

interface ApiRepairRequest {
  id: string | number;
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

interface ApiListResponse {
  count: number;
  results: ApiRepairRequest[];
}

function toRepairRequest(item: ApiRepairRequest): RepairRequest {
  return {
    id: String(item.id),
    title: item.title,
    description: item.description,
    equipment_name: item.equipment_name,
    equipment_serial: item.equipment_serial,
    status: item.status,
    priority: item.priority,
    assigned_to: item.assigned_to,
    requester_name: item.requester_name,
    requester_contact: item.requester_contact,
    notes: item.notes,
    created_at: item.created_at,
    updated_at: item.updated_at,
    completed_at: item.completed_at,
  };
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const errorBody = await response.json();
      message = errorBody?.error?.message || message;
    } catch {
      // no-op
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function fetchRepairRequests(params: FetchParams = {}): Promise<FetchResult> {
  const { status = 'all', priority = 'all', search = '', page = 1, pageSize = 10 } = params;
  const paramsUrl = new URLSearchParams();
  if (status !== 'all') paramsUrl.set('status', status);
  if (priority !== 'all') paramsUrl.set('priority', priority);
  if (search.trim()) paramsUrl.set('search', search.trim());
  paramsUrl.set('page', String(page));
  paramsUrl.set('page_size', String(pageSize));

  const response = await requestJson<ApiListResponse>(`/repair-requests/?${paramsUrl.toString()}`);
  return {
    data: response.results.map(toRepairRequest),
    count: response.count,
  };
}

export async function fetchRepairRequestById(id: string): Promise<RepairRequest> {
  const response = await requestJson<ApiRepairRequest>(`/repair-requests/${id}/`);
  return toRepairRequest(response);
}

export async function createRepairRequest(payload: RepairRequestInsert): Promise<RepairRequest> {
  const response = await requestJson<ApiRepairRequest>('/repair-requests/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return toRepairRequest(response);
}

export async function updateRepairRequest(
  id: string,
  payload: Partial<RepairRequestInsert>
): Promise<RepairRequest> {
  const response = await requestJson<ApiRepairRequest>(`/repair-requests/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return toRepairRequest(response);
}

export async function deleteRepairRequest(id: string): Promise<void> {
  await requestJson<void>(`/repair-requests/${id}/`, {
    method: 'DELETE',
  });
}

export async function fetchStats(): Promise<Record<string, number>> {
  return requestJson<Record<string, number>>('/repair-requests/stats/');
}
