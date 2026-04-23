import { X, Pencil, Trash2, User, Wrench, Calendar, FileText, Hash } from 'lucide-react';
import type { RepairRequest, RepairStatus } from '../types';
import { STATUS_CONFIG, STATUS_TRANSITIONS } from '../lib/config';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

interface Props {
  request: RepairRequest;
  onClose: () => void;
  onEdit: (r: RepairRequest) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: RepairStatus) => Promise<void>;
  statusChanging: string | null;
}

function Field({ label, value, icon: Icon }: { label: string; value?: string | null; icon?: React.ElementType }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      {Icon && (
        <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Icon className="w-3.5 h-3.5 text-slate-500" />
        </div>
      )}
      <div>
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-sm text-slate-800 mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function RequestDetailDrawer({
  request,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  statusChanging,
}: Props) {
  const transitions = STATUS_TRANSITIONS[request.status];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white shadow-2xl flex flex-col h-full overflow-y-auto animate-[slideIn_0.2s_ease-out]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 sticky top-0 bg-white z-10">
          <p className="text-sm font-semibold text-slate-900">Детали заявки</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit(request)}
              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Редактировать"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(request.id)}
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Удалить"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{request.title}</h2>
            <div className="flex items-center gap-2 mt-2">
              <StatusBadge status={request.status} />
              <PriorityBadge priority={request.priority} />
            </div>
          </div>

          {request.description && (
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Описание</p>
              <p className="text-sm text-slate-700 leading-relaxed">{request.description}</p>
            </div>
          )}

          <div className="space-y-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Оборудование</p>
            <Field label="Наименование" value={request.equipment_name} icon={Wrench} />
            {request.equipment_serial && (
              <Field label="Серийный / инвентарный номер" value={request.equipment_serial} icon={Hash} />
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Участники</p>
            <Field label="Заявитель" value={request.requester_name} icon={User} />
            {request.requester_contact && (
              <Field label="Контакт заявителя" value={request.requester_contact} icon={FileText} />
            )}
            {request.assigned_to && (
              <Field label="Исполнитель" value={request.assigned_to} icon={User} />
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Даты</p>
            <Field label="Создана" value={formatDateTime(request.created_at)} icon={Calendar} />
            <Field label="Обновлена" value={formatDateTime(request.updated_at)} icon={Calendar} />
            {request.completed_at && (
              <Field label="Завершена" value={formatDateTime(request.completed_at)} icon={Calendar} />
            )}
          </div>

          {request.notes && (
            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Примечания</p>
              <p className="text-sm text-slate-700 leading-relaxed bg-amber-50 rounded-xl p-4 border border-amber-100">
                {request.notes}
              </p>
            </div>
          )}

          {transitions.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Изменить статус
              </p>
              <div className="flex flex-wrap gap-2">
                {transitions.map((next) => {
                  const cfg = STATUS_CONFIG[next];
                  return (
                    <button
                      key={next}
                      onClick={() => onStatusChange(request.id, next)}
                      disabled={statusChanging === request.id}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${cfg.color} ${cfg.bg} ${cfg.border} hover:opacity-80 disabled:opacity-50`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                      {statusChanging === request.id ? 'Обновление...' : cfg.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
