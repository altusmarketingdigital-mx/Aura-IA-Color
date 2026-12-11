import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Edit,
  Plus,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import api from '../../services/api';

interface AppointmentRecord {
  id: string;
  bookingCode: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  notes?: string | null;
  customer?: {
    id: string;
    name: string;
    phone: string;
    email?: string | null;
  };
  service?: {
    id: string;
    name: string;
    price: number;
  };
}

interface ServiceOption {
  id: string;
  name: string;
  price: number;
  durationMinutes: number;
}

const TIME_SLOTS = ['10:00', '12:00', '14:00', '16:00', '18:00'];

const STATUS_BADGES: Record<string, { label: string; cls: string }> = {
  PENDING: {
    label: 'Pendiente',
    cls: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  },
  CONFIRMED: {
    label: 'Confirmada',
    cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  COMPLETED: {
    label: 'Completada',
    cls: 'bg-[#C6A15B]/20 text-[#DFBF7E] border-[#C6A15B]/40',
  },
  CANCELLED: {
    label: 'Cancelada',
    cls: 'bg-red-500/15 text-red-400 border-red-500/30',
  },
  REJECTED: {
    label: 'Rechazada',
    cls: 'bg-red-500/15 text-red-400 border-red-500/30',
  },
};

export const SystemAppointmentsTab: React.FC = () => {
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Modal Nueva Cita Manual
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newForm, setNewForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    serviceId: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    notes: '',
  });

  // Modal Modificar / Reagendar
  const [editingAppt, setEditingAppt] = useState<AppointmentRecord | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    newDate: '',
    newStartTime: '10:00',
    reason: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [apptsRes, servRes] = await Promise.all([
        api.get('/admin/appointments'),
        api.get('/services'),
      ]);
      const apptsList = apptsRes.data?.data || apptsRes.data || [];
      setAppointments(Array.isArray(apptsList) ? apptsList : []);

      // /services puede devolver categorías con services[] o lista plana
      const rawServ = servRes.data?.data || servRes.data || [];
      const flatServices: ServiceOption[] = [];
      if (Array.isArray(rawServ)) {
        for (const item of rawServ) {
          if (Array.isArray(item.services)) {
            for (const s of item.services) {
              flatServices.push({
                id: s.id,
                name: s.name,
                price: Number(s.price || 0),
                durationMinutes: Number(s.durationMinutes || 120),
              });
            }
          } else if (item.id && item.name) {
            flatServices.push({
              id: item.id,
              name: item.name,
              price: Number(item.price || 0),
              durationMinutes: Number(item.durationMinutes || 120),
            });
          }
        }
      }
      setServices(flatServices);
      if (flatServices.length > 0 && !newForm.serviceId) {
        setNewForm((prev) => ({ ...prev, serviceId: flatServices[0].id }));
      }
    } catch {
      setFeedback({ type: 'err', text: 'No se pudieron cargar las citas.' });
    } finally {
      setLoading(false);
    }
  }, [newForm.serviceId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.customerName.trim() || !newForm.customerPhone.trim() || !newForm.serviceId) {
      setFeedback({ type: 'err', text: 'Completa nombre, teléfono y servicio.' });
      return;
    }
    setCreating(true);
    setFeedback(null);
    try {
      await api.post('/appointments', {
        customerName: newForm.customerName.trim(),
        customerPhone: newForm.customerPhone.trim(),
        customerEmail: newForm.customerEmail.trim() || undefined,
        serviceId: newForm.serviceId,
        date: newForm.date,
        startTime: newForm.startTime,
        notes: newForm.notes.trim() || 'Cita registrada manualmente desde /system',
      });
      setShowCreateModal(false);
      setNewForm((prev) => ({
        ...prev,
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        notes: '',
      }));
      setFeedback({ type: 'ok', text: 'Cita registrada manualmente con éxito.' });
      await loadData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Error al registrar la cita.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = (appt: AppointmentRecord) => {
    setEditingAppt(appt);
    setEditForm({
      newDate: String(appt.date).split('T')[0],
      newStartTime: appt.startTime || '10:00',
      reason: '',
    });
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAppt) return;
    setSavingEdit(true);
    setFeedback(null);
    try {
      await api.post(`/admin/appointments/${editingAppt.id}/reschedule`, {
        newDate: editForm.newDate,
        newStartTime: editForm.newStartTime,
        reason: editForm.reason.trim() || 'Modificación manual desde /system',
      });
      setEditingAppt(null);
      setFeedback({ type: 'ok', text: 'Cita modificada y reagendada correctamente.' });
      await loadData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'No se pudo modificar la cita.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleQuickStatus = async (id: string, action: 'confirm' | 'cancel') => {
    setFeedback(null);
    try {
      await api.post(`/admin/appointments/${id}/${action}`, {
        reason: action === 'cancel' ? 'Cancelada desde /system' : undefined,
      });
      setFeedback({
        type: 'ok',
        text: action === 'confirm' ? 'Cita confirmada.' : 'Cita cancelada.',
      });
      await loadData();
    } catch {
      setFeedback({ type: 'err', text: 'No se pudo actualizar el estado de la cita.' });
    }
  };

  const filtered = appointments.filter((a) => {
    if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (a.customer?.name || '').toLowerCase().includes(q) ||
      (a.customer?.phone || '').toLowerCase().includes(q) ||
      (a.bookingCode || '').toLowerCase().includes(q) ||
      (a.service?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      {/* Barra superior */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#151515] border border-[#262626] p-4 rounded-sm">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por cliente, teléfono, código o servicio..."
              className="w-full bg-[#1B1B1B] border border-[#2D2D2D] rounded-sm pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#C6A15B]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#1B1B1B] border border-[#2D2D2D] rounded-sm px-3 py-2 text-xs text-[#F5F1E9] focus:outline-none focus:border-[#C6A15B]"
          >
            <option value="ALL">Todos los estados</option>
            <option value="PENDING">Pendientes</option>
            <option value="CONFIRMED">Confirmadas</option>
            <option value="COMPLETED">Completadas</option>
            <option value="CANCELLED">Canceladas</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-[#C6A15B] hover:bg-[#DFBF7E] text-[#111111] font-bold text-xs uppercase tracking-wider rounded-sm flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Cita Manual</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-sm border text-xs ${
            feedback.type === 'ok'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Tabla de citas */}
      <div className="bg-[#151515] border border-[#262626] rounded-sm overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-xs text-[#888888]">Cargando citas...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#888888]">
            No hay citas que coincidan con el filtro.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#262626] text-[10px] uppercase tracking-wider text-[#888888]">
                <th className="py-3 px-4">Código</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Servicio</th>
                <th className="py-3 px-4">Fecha y Hora</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222222] text-xs">
              {filtered.map((appt) => {
                const badge = STATUS_BADGES[appt.status] || {
                  label: appt.status,
                  cls: 'bg-[#222222] text-[#CCCCCC] border-[#333333]',
                };
                return (
                  <tr key={appt.id} className="hover:bg-[#1A1A1A] transition-colors">
                    <td className="py-3 px-4 font-mono text-[11px] text-[#C6A15B]">
                      {appt.bookingCode}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-white">{appt.customer?.name || 'Cliente'}</p>
                      <p className="text-[11px] text-[#888888]">{appt.customer?.phone}</p>
                    </td>
                    <td className="py-3 px-4 text-[#E5E5E5]">
                      {appt.service?.name || 'Servicio'}
                    </td>
                    <td className="py-3 px-4">
                      <p className="flex items-center gap-1.5 text-white">
                        <Calendar className="w-3.5 h-3.5 text-[#C6A15B]" />
                        <span>{String(appt.date).split('T')[0]}</span>
                      </p>
                      <p className="flex items-center gap-1.5 text-[11px] text-[#888888] mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{appt.startTime} hrs</span>
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-[10px] uppercase tracking-wider rounded-full border ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(appt)}
                          title="Modificar / Reagendar"
                          className="px-2.5 py-1.5 bg-[#222222] hover:bg-[#C6A15B] hover:text-[#111111] text-[#DFBF7E] rounded-sm text-[11px] flex items-center gap-1 transition-colors"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Modificar</span>
                        </button>
                        {appt.status === 'PENDING' && (
                          <button
                            type="button"
                            onClick={() => handleQuickStatus(appt.id, 'confirm')}
                            title="Confirmar cita"
                            className="p-1.5 bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-400 rounded-sm transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {appt.status !== 'CANCELLED' && appt.status !== 'COMPLETED' && (
                          <button
                            type="button"
                            onClick={() => handleQuickStatus(appt.id, 'cancel')}
                            title="Cancelar cita"
                            className="p-1.5 bg-red-500/15 hover:bg-red-500/30 text-red-400 rounded-sm transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal: Registrar Cita Manual */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#151515] border border-[#2D2D2D] rounded-sm w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#262626] pb-3">
              <h3 className="font-serif text-base text-white">Registrar Cita Manual</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-[#888888] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#888888] mb-1">Nombre del Cliente *</label>
                <input
                  type="text"
                  required
                  value={newForm.customerName}
                  onChange={(e) => setNewForm({ ...newForm, customerName: e.target.value })}
                  className="w-full bg-[#1B1B1B] border border-[#2D2D2D] rounded-sm px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#888888] mb-1">Teléfono *</label>
                  <input
                    type="tel"
                    required
                    value={newForm.customerPhone}
                    onChange={(e) => setNewForm({ ...newForm, customerPhone: e.target.value })}
                    className="w-full bg-[#1B1B1B] border border-[#2D2D2D] rounded-sm px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#888888] mb-1">Correo (opcional)</label>
                  <input
                    type="email"
                    value={newForm.customerEmail}
                    onChange={(e) => setNewForm({ ...newForm, customerEmail: e.target.value })}
                    className="w-full bg-[#1B1B1B] border border-[#2D2D2D] rounded-sm px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#888888] mb-1">Servicio *</label>
                <select
                  required
                  value={newForm.serviceId}
                  onChange={(e) => setNewForm({ ...newForm, serviceId: e.target.value })}
                  className="w-full bg-[#1B1B1B] border border-[#2D2D2D] rounded-sm px-3 py-2 text-white"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — ${s.price.toLocaleString('es-MX')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#888888] mb-1">Fecha *</label>
                  <input
                    type="date"
                    required
                    value={newForm.date}
                    onChange={(e) => setNewForm({ ...newForm, date: e.target.value })}
                    className="w-full bg-[#1B1B1B] border border-[#2D2D2D] rounded-sm px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#888888] mb-1">Hora *</label>
                  <select
                    value={newForm.startTime}
                    onChange={(e) => setNewForm({ ...newForm, startTime: e.target.value })}
                    className="w-full bg-[#1B1B1B] border border-[#2D2D2D] rounded-sm px-3 py-2 text-white"
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>
                        {t} hrs
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#888888] mb-1">Notas</label>
                <textarea
                  rows={2}
                  value={newForm.notes}
                  onChange={(e) => setNewForm({ ...newForm, notes: e.target.value })}
                  className="w-full bg-[#1B1B1B] border border-[#2D2D2D] rounded-sm px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-[#222222] text-[#CCCCCC] rounded-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 bg-[#C6A15B] text-[#111111] font-bold rounded-sm disabled:opacity-50"
                >
                  {creating ? 'Guardando...' : 'Guardar Cita'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Modificar / Reagendar Cita */}
      {editingAppt && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#151515] border border-[#2D2D2D] rounded-sm w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#262626] pb-3">
              <h3 className="font-serif text-base text-white">
                Modificar Cita ({editingAppt.bookingCode})
              </h3>
              <button
                type="button"
                onClick={() => setEditingAppt(null)}
                className="text-[#888888] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReschedule} className="space-y-3 text-xs">
              <div className="p-3 bg-[#1B1B1B] rounded-sm border border-[#262626]">
                <p className="font-semibold text-white">{editingAppt.customer?.name}</p>
                <p className="text-[#888888]">{editingAppt.service?.name}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#888888] mb-1">Nueva Fecha *</label>
                  <input
                    type="date"
                    required
                    value={editForm.newDate}
                    onChange={(e) => setEditForm({ ...editForm, newDate: e.target.value })}
                    className="w-full bg-[#1B1B1B] border border-[#2D2D2D] rounded-sm px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#888888] mb-1">Nueva Hora *</label>
                  <select
                    value={editForm.newStartTime}
                    onChange={(e) => setEditForm({ ...editForm, newStartTime: e.target.value })}
                    className="w-full bg-[#1B1B1B] border border-[#2D2D2D] rounded-sm px-3 py-2 text-white"
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>
                        {t} hrs
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#888888] mb-1">Motivo de modificación</label>
                <input
                  type="text"
                  value={editForm.reason}
                  onChange={(e) => setEditForm({ ...editForm, reason: e.target.value })}
                  placeholder="Ej. Cambio solicitado por el cliente"
                  className="w-full bg-[#1B1B1B] border border-[#2D2D2D] rounded-sm px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingAppt(null)}
                  className="px-4 py-2 bg-[#222222] text-[#CCCCCC] rounded-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 bg-[#C6A15B] text-[#111111] font-bold rounded-sm disabled:opacity-50"
                >
                  {savingEdit ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
