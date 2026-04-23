import { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  Eye,
  Loader2,
  SlidersHorizontal,
  RefreshCw,
} from 'lucide-react';
import {
  fetchRepairRequests,
  createRepairRequest,
  updateRepairRequest,
  deleteRepairRequest,
} from '../lib/api';
import { ALL_STATUSES, ALL_PRIORITIES, STATUS_CONFIG, PRIORITY_CONFIG, STATUS_TRANSITIONS } from '../lib/config';
import type { RepairRequest, RepairRequestInsert, FilterState, RepairStatus } from '../types';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import RequestModal from '../components/RequestModal';
import ConfirmDialog from '../components/ConfirmDialog';
import RequestDetailDrawer from './RequestDetailDrawer';

const PAGE_SIZE = 8;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function RequestsList() {
  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [filters, setFilters] = useState<FilterState>({
    status: 'all',
    priority: 'all',
    search: '',
  });
  const [searchInput, setSearchInput] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editRequest, setEditRequest] = useState<RepairRequest | null>(null);
  const [viewRequest, setViewRequest] = useState<RepairRequest | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [statusChangeTarget, setStatusChangeTarget] = useState<{ id: string; status: RepairStatus } | null>(null);
  const [statusChanging, setStatusChanging] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchRepairRequests({
        status: filters.status,
        priority: filters.priority,
        search: filters.search,
        page,
        pageSize: PAGE_SIZE,
      });
      setRequests(result.data);
      setTotal(result.count);
    } finally {
      setLoading(false);
    }
  }, [filters, page, refreshKey]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters((f) => ({ ...f, search: searchInput }));
    setPage(1);
  };

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const handleSave = async (data: RepairRequestInsert) => {
    if (editRequest) {
      await updateRepairRequest(editRequest.id, data);
    } else {
      await createRepairRequest(data);
    }
    setShowModal(false);
    setEditRequest(null);
    setRefreshKey((k) => k + 1);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      await deleteRepairRequest(deleteId);
      setDeleteId(null);
      setRefreshKey((k) => k + 1);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: RepairStatus) => {
    setStatusChanging(id);
    try {
      const updated = await updateRepairRequest(id, { status: newStatus });
      setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
      if (viewRequest?.id === id) setViewRequest(updated);
    } finally {
      setStatusChanging(null);
      setStatusChangeTarget(null);
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Заявки на ремонт</h1>
          <p className="text-sm text-slate-500 mt-1">
            {total > 0 ? `Найдено ${total} заявок` : 'Заявок не найдено'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setRefreshKey((k) => k + 1)}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            title="Обновить"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => { setEditRequest(null); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Новая заявка
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200">
        <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3 items-center">
          <form onSubmit={handleSearch} className="flex items-center gap-2 flex-1 min-w-48">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Поиск по заявкам..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-2 text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Найти
            </button>
          </form>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-400" />
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 bg-white"
            >
              <option value="all">Все статусы</option>
              {ALL_STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
              ))}
            </select>
            <select
              value={filters.priority}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
              className="text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 bg-white"
            >
              <option value="all">Все приоритеты</option>
              {ALL_PRIORITIES.map((p) => (
                <option key={p} value={p}>{PRIORITY_CONFIG[p].label}</option>
              ))}
            </select>
            {(filters.status !== 'all' || filters.priority !== 'all' || filters.search) && (
              <button
                onClick={() => {
                  setFilters({ status: 'all', priority: 'all', search: '' });
                  setSearchInput('');
                  setPage(1);
                }}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium px-2 py-1 hover:bg-blue-50 rounded-lg transition-colors"
              >
                Сбросить
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          </div>
        ) : requests.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Filter className="w-10 h-10 text-slate-300 mb-3" />
            <p className="text-slate-500 font-medium">Заявки не найдены</p>
            <p className="text-slate-400 text-sm mt-1">Попробуйте изменить параметры фильтрации</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  {['Заявка', 'Оборудование', 'Заявитель', 'Приоритет', 'Статус', 'Дата', 'Действия'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 first:pl-6 last:pr-6">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => {
                  const transitions = STATUS_TRANSITIONS[req.status];
                  return (
                    <tr key={req.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="pl-6 pr-4 py-4 max-w-xs">
                        <p className="text-sm font-medium text-slate-900 truncate">{req.title}</p>
                        {req.assigned_to && (
                          <p className="text-xs text-slate-400 mt-0.5 truncate">
                            Исполнитель: {req.assigned_to}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-slate-700 truncate max-w-[160px]">{req.equipment_name}</p>
                        {req.equipment_serial && (
                          <p className="text-xs text-slate-400 mt-0.5">{req.equipment_serial}</p>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-slate-700 whitespace-nowrap">{req.requester_name}</p>
                        {req.requester_contact && (
                          <p className="text-xs text-slate-400 mt-0.5">{req.requester_contact}</p>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <PriorityBadge priority={req.priority} size="sm" />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-1.5">
                          <StatusBadge status={req.status} size="sm" />
                          {transitions.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {transitions.map((next) => (
                                <button
                                  key={next}
                                  onClick={() => handleStatusChange(req.id, next)}
                                  disabled={statusChanging === req.id}
                                  className={`text-[10px] font-medium px-1.5 py-0.5 rounded border cursor-pointer transition-colors ${STATUS_CONFIG[next].color} ${STATUS_CONFIG[next].bg} ${STATUS_CONFIG[next].border} hover:opacity-80 disabled:opacity-50`}
                                >
                                  {statusChanging === req.id ? '...' : `→ ${STATUS_CONFIG[next].label}`}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-xs text-slate-500 whitespace-nowrap">{formatDate(req.created_at)}</p>
                      </td>
                      <td className="pr-6 pl-4 py-4">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => setViewRequest(req)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Просмотр"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => { setEditRequest(req); setShowModal(true); }}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Редактировать"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteId(req.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Удалить"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200">
            <p className="text-sm text-slate-500">
              Страница {page} из {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => p - 1)}
                disabled={page === 1}
                className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 text-sm rounded-lg transition-colors ${
                    p === page
                      ? 'bg-blue-600 text-white font-medium'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page === totalPages}
                className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <RequestModal
          request={editRequest}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditRequest(null); }}
        />
      )}

      {deleteId && (
        <ConfirmDialog
          title="Удалить заявку?"
          message="Это действие необратимо. Заявка будет удалена без возможности восстановления."
          confirmLabel="Удалить"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          loading={deleteLoading}
        />
      )}

      {viewRequest && (
        <RequestDetailDrawer
          request={viewRequest}
          onClose={() => setViewRequest(null)}
          onEdit={(r) => { setViewRequest(null); setEditRequest(r); setShowModal(true); }}
          onDelete={(id) => { setViewRequest(null); setDeleteId(id); }}
          onStatusChange={handleStatusChange}
          statusChanging={statusChanging}
        />
      )}

      {statusChangeTarget && (
        <ConfirmDialog
          title="Изменить статус?"
          message={`Новый статус: ${STATUS_CONFIG[statusChangeTarget.status].label}`}
          confirmLabel="Изменить"
          onConfirm={() => handleStatusChange(statusChangeTarget.id, statusChangeTarget.status)}
          onCancel={() => setStatusChangeTarget(null)}
        />
      )}
    </div>
  );
}
