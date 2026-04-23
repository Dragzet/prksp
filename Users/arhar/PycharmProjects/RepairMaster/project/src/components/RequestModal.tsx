import { useState, useEffect } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import type { RepairRequest, RepairRequestInsert, RepairStatus, RepairPriority } from '../types';
import { ALL_PRIORITIES, ALL_STATUSES, STATUS_CONFIG, PRIORITY_CONFIG } from '../lib/config';

interface Props {
  request?: RepairRequest | null;
  onSave: (data: RepairRequestInsert) => Promise<void>;
  onClose: () => void;
}

const EMPTY_FORM: RepairRequestInsert = {
  title: '',
  description: '',
  equipment_name: '',
  equipment_serial: '',
  status: 'new',
  priority: 'medium',
  assigned_to: '',
  requester_name: '',
  requester_contact: '',
  notes: '',
};

export default function RequestModal({ request, onSave, onClose }: Props) {
  const [form, setForm] = useState<RepairRequestInsert>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (request) {
      setForm({
        title: request.title,
        description: request.description,
        equipment_name: request.equipment_name,
        equipment_serial: request.equipment_serial,
        status: request.status,
        priority: request.priority,
        assigned_to: request.assigned_to,
        requester_name: request.requester_name,
        requester_contact: request.requester_contact,
        notes: request.notes,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [request]);

  const set = (field: keyof RepairRequestInsert) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = 'Введите краткое описание';
    if (!form.equipment_name.trim()) errs.equipment_name = 'Введите наименование оборудования';
    if (!form.requester_name.trim()) errs.requester_name = 'Введите имя заявителя';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await onSave(form);
    } finally {
      setLoading(false);
    }
  };

  const isEdit = !!request;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-8">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            {isEdit ? 'Редактировать заявку' : 'Новая заявка на ремонт'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1">
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Краткое описание <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={set('title')}
                placeholder="Например: Не включается принтер"
                className={`w-full px-3 py-2 rounded-lg border text-sm outline-none transition-all ${
                  errors.title
                    ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-200'
                    : 'border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                }`}
              />
              {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Подробное описание проблемы <span className="text-red-500">*</span>
              </label>
              <textarea
                value={form.description}
                onChange={set('description')}
                rows={3}
                placeholder="Опишите проблему подробнее..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Наименование оборудования <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.equipment_name}
                  onChange={set('equipment_name')}
                  placeholder="Модель/тип оборудования"
                  className={`w-full px-3 py-2 rounded-lg border text-sm outline-none transition-all ${
                    errors.equipment_name
                      ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-200'
                      : 'border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                  }`}
                />
                {errors.equipment_name && (
                  <p className="text-xs text-red-500 mt-1">{errors.equipment_name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Серийный номер / Инвентарный номер <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.equipment_serial}
                  onChange={set('equipment_serial')}
                  placeholder="SN-XXXXX"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Статус</label>
                <select
                  value={form.status}
                  onChange={set('status')}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all bg-white"
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_CONFIG[s as RepairStatus].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Приоритет</label>
                <select
                  value={form.priority}
                  onChange={set('priority')}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all bg-white"
                >
                  {ALL_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {PRIORITY_CONFIG[p as RepairPriority].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Заявитель <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.requester_name}
                  onChange={set('requester_name')}
                  placeholder="ФИО заявителя"
                  className={`w-full px-3 py-2 rounded-lg border text-sm outline-none transition-all ${
                    errors.requester_name
                      ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-200'
                      : 'border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                  }`}
                />
                {errors.requester_name && (
                  <p className="text-xs text-red-500 mt-1">{errors.requester_name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Контакт заявителя</label>
                <input
                  type="text"
                  value={form.requester_contact}
                  onChange={set('requester_contact')}
                  placeholder="Email или телефон"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Назначен исполнитель
              </label>
              <input
                type="text"
                value={form.assigned_to}
                onChange={set('assigned_to')}
                placeholder="ФИО техника"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Примечания</label>
              <textarea
                value={form.notes}
                onChange={set('notes')}
                rows={2}
                placeholder="Дополнительные заметки..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all resize-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isEdit ? 'Сохранить изменения' : 'Создать заявку'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
