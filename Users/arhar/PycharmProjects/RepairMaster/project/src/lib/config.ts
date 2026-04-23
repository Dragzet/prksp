import type { RepairStatus, RepairPriority, StatusConfig, PriorityConfig } from '../types';

export const STATUS_CONFIG: Record<RepairStatus, StatusConfig> = {
  new: {
    label: 'Новая',
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
  },
  in_progress: {
    label: 'В работе',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  waiting_parts: {
    label: 'Ожидание запчастей',
    color: 'text-orange-700',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    dot: 'bg-orange-500',
  },
  done: {
    label: 'Завершена',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  canceled: {
    label: 'Отменена',
    color: 'text-slate-600',
    bg: 'bg-slate-100',
    border: 'border-slate-200',
    dot: 'bg-slate-400',
  },
};

export const PRIORITY_CONFIG: Record<RepairPriority, PriorityConfig> = {
  low: {
    label: 'Низкий',
    color: 'text-slate-600',
    bg: 'bg-slate-100',
    border: 'border-slate-200',
  },
  medium: {
    label: 'Средний',
    color: 'text-sky-700',
    bg: 'bg-sky-50',
    border: 'border-sky-200',
  },
  high: {
    label: 'Высокий',
    color: 'text-rose-700',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
  },
  critical: {
    label: 'Критический',
    color: 'text-red-800',
    bg: 'bg-red-100',
    border: 'border-red-300',
  },
};

export const STATUS_TRANSITIONS: Record<RepairStatus, RepairStatus[]> = {
  new: ['in_progress', 'canceled'],
  in_progress: ['waiting_parts', 'done', 'canceled'],
  waiting_parts: ['in_progress', 'canceled'],
  done: [],
  canceled: [],
};

export const ALL_STATUSES: RepairStatus[] = ['new', 'in_progress', 'waiting_parts', 'done', 'canceled'];
export const ALL_PRIORITIES: RepairPriority[] = ['low', 'medium', 'high', 'critical'];
