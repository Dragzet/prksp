import { useEffect, useState } from 'react';
import {
  ClipboardList,
  Wrench,
  Clock,
  CheckCircle2,
  XCircle,
  Package,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import { fetchStats, fetchRepairRequests } from '../lib/api';
import { STATUS_CONFIG, PRIORITY_CONFIG } from '../lib/config';
import type { RepairRequest, Page } from '../types';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

interface Props {
  onNavigate: (page: Page) => void;
}

interface StatCardProps {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
  bg: string;
}

function StatCard({ label, value, icon: Icon, color, bg }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bg}`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function Dashboard({ onNavigate }: Props) {
  const [stats, setStats] = useState<Record<string, number>>({});
  const [recent, setRecent] = useState<RepairRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchStats(), fetchRepairRequests({ pageSize: 5 })]).then(([s, r]) => {
      setStats(s);
      setRecent(r.data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  const statCards: StatCardProps[] = [
    {
      label: 'Всего заявок',
      value: stats.total ?? 0,
      icon: ClipboardList,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'Новые',
      value: stats.new ?? 0,
      icon: Clock,
      color: STATUS_CONFIG.new.color,
      bg: STATUS_CONFIG.new.bg,
    },
    {
      label: 'В работе',
      value: stats.in_progress ?? 0,
      icon: Wrench,
      color: STATUS_CONFIG.in_progress.color,
      bg: STATUS_CONFIG.in_progress.bg,
    },
    {
      label: 'Ожид. запчасти',
      value: stats.waiting_parts ?? 0,
      icon: Package,
      color: STATUS_CONFIG.waiting_parts.color,
      bg: STATUS_CONFIG.waiting_parts.bg,
    },
    {
      label: 'Завершены',
      value: stats.done ?? 0,
      icon: CheckCircle2,
      color: STATUS_CONFIG.done.color,
      bg: STATUS_CONFIG.done.bg,
    },
    {
      label: 'Отменены',
      value: stats.canceled ?? 0,
      icon: XCircle,
      color: STATUS_CONFIG.canceled.color,
      bg: STATUS_CONFIG.canceled.bg,
    },
  ];

  const active = (stats.new ?? 0) + (stats.in_progress ?? 0) + (stats.waiting_parts ?? 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Панель управления</h1>
        <p className="text-sm text-slate-500 mt-1">Обзор текущего состояния заявок на ремонт</p>
      </div>

      {((stats.critical ?? 0) > 0 || (stats.high ?? 0) > 0) && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-rose-800">Требуют внимания</p>
            <p className="text-sm text-rose-600 mt-0.5">
              {stats.critical ?? 0} критических и {stats.high ?? 0} высокоприоритетных заявок ожидают
              обработки.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-900">Последние заявки</h2>
            </div>
            <button
              onClick={() => onNavigate('requests')}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 transition-colors"
            >
              Все заявки <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {recent.map((req) => (
              <div key={req.id} className="px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 truncate">{req.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{req.equipment_name}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <PriorityBadge priority={req.priority} size="sm" />
                    <StatusBadge status={req.status} size="sm" />
                    <span className="text-xs text-slate-400">{formatDate(req.created_at)}</span>
                  </div>
                </div>
              </div>
            ))}
            {recent.length === 0 && (
              <div className="px-6 py-10 text-center text-sm text-slate-500">
                Заявок пока нет
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Статус заявок</h2>
            <div className="space-y-3">
              {(['new', 'in_progress', 'waiting_parts', 'done', 'canceled'] as const).map((s) => {
                const count = stats[s] ?? 0;
                const pct = stats.total ? Math.round((count / stats.total) * 100) : 0;
                const cfg = STATUS_CONFIG[s];
                return (
                  <div key={s}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className={`font-medium ${cfg.color}`}>{cfg.label}</span>
                      <span className="text-slate-500">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${cfg.dot}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Приоритеты</h2>
            <div className="space-y-3">
              {(['critical', 'high', 'medium', 'low'] as const).map((p) => {
                const cfg = PRIORITY_CONFIG[p];
                return (
                  <div key={p} className={`flex items-center justify-between rounded-lg px-3 py-2 ${cfg.bg}`}>
                    <span className={`text-xs font-medium ${cfg.color}`}>{cfg.label}</span>
                    <span className={`text-sm font-bold ${cfg.color}`}>{stats[p] ?? 0}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-blue-600 rounded-2xl p-5 text-white">
            <p className="text-xs text-blue-200 font-medium uppercase tracking-wider">Активных заявок</p>
            <p className="text-4xl font-bold mt-1">{active}</p>
            <p className="text-xs text-blue-200 mt-2">из {stats.total ?? 0} всего</p>
          </div>
        </div>
      </div>
    </div>
  );
}
