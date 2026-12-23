import React, { useState, useEffect, useMemo } from 'react';
import { 
  Lock, 
  Trash2, 
  CheckCircle, 
  X, 
  Calendar, 
  Clock, 
  Phone, 
  ShieldAlert, 
  Search, 
  Ban, 
  ExternalLink,
  PlusCircle,
  Copy,
  Check,
  LogOut
} from 'lucide-react';
import type { Booking, BlockedSlot } from '../types';
import { BUSINESS_INFO } from '../constants/business';
import { BARBERSHOP_SERVICES } from '../constants/services';
import { ADMIN_START_TIMES } from '../constants/schedule';
import {
  adminListBookings,
  adminListBlocks,
  adminCreateBooking,
  adminSetStatus,
  adminDeleteBooking,
  adminToggleBlock,
  adminListAtendimentos,
  adminSaveAtendimento,
  adminDeleteAtendimento,
} from '../services/agenda';
import type { NewBookingInput, Atendimento } from '../services/agenda';
import { formatShortDateWithWeek } from '../utils/date-time';

/** Formulário de lançamento de atendimento (valores em texto enquanto o barbeiro digita) */
interface AtendimentoForm {
  id?: string;
  bookingId: string;
  date: string;
  time: string;
  barber: string;
  customerName: string;
  service: string;
  price: string;
}
import { formatCurrency, cleanPhoneNumber, formatPhoneNumber } from '../utils/mask';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onDataChanged: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose, onDataChanged }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  
  // Data
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>([]);
  
  // Filters
  const [filterDateMode, setFilterDateMode] = useState<'today' | 'tomorrow' | 'all' | 'custom'>('today');
  const [customFilterDate, setCustomFilterDate] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'bookings' | 'quick_booking' | 'block_tool'>('bookings');
  
  // Quick Add Booking Form State
  const [quickName, setQuickName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickServiceId, setQuickServiceId] = useState(BARBERSHOP_SERVICES[0].id);
  const [quickDate, setQuickDate] = useState('');
  const [quickTime, setQuickTime] = useState('10:00');
  const [quickErrors, setQuickErrors] = useState<{ name?: string; phone?: string }>({});

  // Notification toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Manual block tool state
  const [blockDate, setBlockDate] = useState('');
  const [blockTime, setBlockTime] = useState('10:00');

  // Resumo por período (semana, mês ou ano)
  const [summaryPeriod, setSummaryPeriod] = useState<'week' | 'month' | 'year'>('week');

  // Atendimentos lançados (serviços realizados, com barbeiro, dia, horário e valor)
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [atForm, setAtForm] = useState<AtendimentoForm | null>(null);

  const todayStr = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  const tomorrowStr = useMemo(() => {
    const tom = new Date();
    tom.setDate(tom.getDate() + 1);
    const y = tom.getFullYear();
    const m = String(tom.getMonth() + 1).padStart(2, '0');
    const d = String(tom.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  useEffect(() => {
    if (isOpen) {
      refreshData();
      if (!blockDate) setBlockDate(todayStr);
      if (!quickDate) setQuickDate(todayStr);
    }
  }, [isOpen, todayStr, blockDate, quickDate]);

  const refreshData = async (pin: string = adminPin) => {
    if (!pin) return;
    try {
      const [b, s, a] = await Promise.all([
        adminListBookings(pin),
        adminListBlocks(pin),
        adminListAtendimentos(pin),
      ]);
      setBookings(b);
      setBlockedSlots(s);
      setAtendimentos(a);
      onDataChanged();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao carregar a agenda.');
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleKeypadPress = (digit: string) => {
    if (pinInput.length < 4) {
      const nextPin = pinInput + digit;
      setPinInput(nextPin);
      setPinError('');
      if (nextPin.length === 4) {
        verifyPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
    setPinError('');
  };

  const handleClearPin = () => {
    setPinInput('');
    setPinError('');
  };

  const verifyPin = async (candidatePin: string) => {
    try {
      const [b, s, a] = await Promise.all([
        adminListBookings(candidatePin),
        adminListBlocks(candidatePin),
        adminListAtendimentos(candidatePin),
      ]);
      setAdminPin(candidatePin);
      setBookings(b);
      setBlockedSlots(s);
      setAtendimentos(a);
      setIsAuthenticated(true);
      setPinError('');
      setPinInput('');
      onDataChanged();
    } catch (err) {
      setPinError(err instanceof Error ? err.message : 'PIN de acesso incorreto.');
      setShakeKey((k) => k + 1);
      setTimeout(() => {
        setPinInput('');
      }, 600);
    }
  };

  const handleCancelAndDeleteBooking = async (bookingId: string, customerName: string) => {
    if (window.confirm(`Tem certeza que deseja cancelar o agendamento de ${customerName}? O horário será liberado na agenda imediatamente.`)) {
      try {
        await adminDeleteBooking(adminPin, bookingId);
        await refreshData();
        showToast('Agendamento cancelado com sucesso e horário liberado!');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Não foi possível cancelar.');
      }
    }
  };

  const handleMarkCompleted = async (bookingId: string) => {
    try {
      await adminSetStatus(adminPin, bookingId, 'completed');
      // Gera o lançamento do atendimento a partir do agendamento, se ainda não existir
      const booking = bookings.find((b) => b.id === bookingId);
      if (booking && !atendimentos.some((a) => a.bookingId === bookingId)) {
        await adminSaveAtendimento(adminPin, {
          bookingId,
          date: booking.date,
          time: booking.time,
          barber: 'Kauã Sales',
          customerName: booking.customerName,
          service: booking.serviceName,
          price: booking.servicePrice,
        });
      }
      await refreshData();
      showToast('Atendimento marcado como concluído!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não foi possível atualizar.');
    }
  };

  const handleToggleBlock = async (date: string, time: string) => {
    try {
      const isNowBlocked = await adminToggleBlock(adminPin, date, time);
      await refreshData();
      showToast(isNowBlocked ? `Horário ${time} bloqueado com sucesso!` : `Horário ${time} desbloqueado e liberado!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não foi possível bloquear o horário.');
    }
  };

  const openNewAtendimento = () => {
    setAtForm({
      bookingId: '',
      date: todayStr,
      time: '10:00',
      barber: 'Kauã Sales',
      customerName: '',
      service: BARBERSHOP_SERVICES[0].name,
      price: String(BARBERSHOP_SERVICES[0].price),
    });
  };

  const openEditAtendimento = (a: Atendimento) => {
    setAtForm({
      id: a.id,
      bookingId: a.bookingId ?? '',
      date: a.date,
      time: a.time,
      barber: a.barber,
      customerName: a.customerName ?? '',
      service: a.service,
      price: String(a.price),
    });
  };

  const handleSaveAtendimento = async () => {
    if (!atForm) return;
    const price = Number(atForm.price.replace(',', '.'));
    if (!atForm.service || Number.isNaN(price) || price < 0) {
      showToast('Informe o serviço e um valor válido.');
      return;
    }
    try {
      await adminSaveAtendimento(adminPin, {
        id: atForm.id,
        bookingId: atForm.bookingId || undefined,
        date: atForm.date,
        time: atForm.time,
        barber: atForm.barber,
        customerName: atForm.customerName.trim() || undefined,
        service: atForm.service,
        price,
      });
      setAtForm(null);
      await refreshData();
      showToast('Atendimento salvo com sucesso!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não foi possível salvar o atendimento.');
    }
  };

  const handleDeleteAtendimento = async (a: Atendimento) => {
    if (!window.confirm(`Apagar o atendimento de ${a.service} (${formatShortDateWithWeek(a.date)} às ${a.time})?`)) return;
    try {
      await adminDeleteAtendimento(adminPin, a.id);
      await refreshData();
      showToast('Atendimento apagado.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não foi possível apagar o atendimento.');
    }
  };

  const handleCopyPhone = (phone: string, id: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    showToast('Número copiado para a área de transferência!');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleQuickAddBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { name?: string; phone?: string } = {};
    if (!quickName.trim()) errors.name = 'Informe o nome do cliente';
    const cleanP = cleanPhoneNumber(quickPhone);
    if (!cleanP || cleanP.length < 10) errors.phone = 'Informe um WhatsApp válido';

    setQuickErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const selectedService = BARBERSHOP_SERVICES.find((s) => s.id === quickServiceId) || BARBERSHOP_SERVICES[0];

    const input: NewBookingInput = {
      customerName: quickName.trim(),
      customerPhone: quickPhone.trim(),
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      servicePrice: selectedService.price,
      serviceDuration: selectedService.durationMinutes,
      date: quickDate,
      time: quickTime,
      notes: 'Agendado manualmente pelo barbeiro',
    };

    try {
      await adminCreateBooking(adminPin, input);
      await refreshData();
      setQuickName('');
      setQuickPhone('');
      setActiveTab('bookings');
      showToast(`Agendamento de ${input.customerName} registrado com sucesso!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não foi possível registrar o agendamento.');
    }
  };

  // Metrics
  const todayBookings = useMemo(() => {
    return bookings.filter(b => b.date === todayStr && b.status !== 'cancelled');
  }, [bookings, todayStr]);

  const todayCompleted = useMemo(() => {
    return todayBookings.filter(b => b.status === 'completed').length;
  }, [todayBookings]);

  const todayRevenue = useMemo(() => {
    return todayBookings.reduce((sum, b) => sum + (b.servicePrice || 0), 0);
  }, [todayBookings]);

  // Período do resumo: semana (seg–dom), mês ou ano corrente
  const periodRange = useMemo(() => {
    const now = new Date();
    const toStr = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    if (summaryPeriod === 'week') {
      const day = now.getDay(); // 0 = domingo
      const start = new Date(now);
      start.setDate(now.getDate() + (day === 0 ? -6 : 1 - day));
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return { start: toStr(start), end: toStr(end), label: 'Esta semana' };
    }
    if (summaryPeriod === 'month') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return { start: toStr(start), end: toStr(end), label: 'Este mês' };
    }
    return { start: `${now.getFullYear()}-01-01`, end: `${now.getFullYear()}-12-31`, label: 'Este ano' };
  }, [summaryPeriod, todayStr]);

  // Somas do período: faturado = atendimentos concluídos; a receber = confirmados ainda não concluídos
  // Atendimentos lançados dentro do período, em ordem de dia e horário
  const periodAtendimentos = useMemo(() => {
    return atendimentos
      .filter((a) => a.date >= periodRange.start && a.date <= periodRange.end)
      .sort((a, b) => (a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)));
  }, [atendimentos, periodRange]);

  // Somas do período: atendimentos lançados + agendamentos concluídos que ainda não têm lançamento
  const periodSummary = useMemo(() => {
    const inRange = (d: string) => d >= periodRange.start && d <= periodRange.end;
    const linkedBookingIds = new Set(
      atendimentos.map((a) => a.bookingId).filter((id): id is string => Boolean(id))
    );
    const legacyCompleted = bookings.filter(
      (b) => b.status === 'completed' && inRange(b.date) && !linkedBookingIds.has(b.id)
    );
    const lines = [
      ...periodAtendimentos.map((a) => ({ name: a.service, price: a.price, client: a.customerName })),
      ...legacyCompleted.map((b) => ({ name: b.serviceName, price: b.servicePrice || 0, client: b.customerName })),
    ];
    const byService = new Map<string, { name: string; count: number; total: number }>();
    lines.forEach((l) => {
      const entry = byService.get(l.name) || { name: l.name, count: 0, total: 0 };
      entry.count += 1;
      entry.total += l.price;
      byService.set(l.name, entry);
    });
    const inPeriod = bookings.filter((b) => b.status !== 'cancelled' && inRange(b.date));
    return {
      scheduled: inPeriod.length,
      completedCount: lines.length,
      clients: new Set(lines.map((l) => l.client).filter(Boolean)).size,
      revenue: lines.reduce((sum, l) => sum + l.price, 0),
      pending: inPeriod
        .filter((b) => b.status === 'confirmed')
        .reduce((sum, b) => sum + (b.servicePrice || 0), 0),
      services: Array.from(byService.values()).sort((a, b) => b.total - a.total),
    };
  }, [bookings, atendimentos, periodAtendimentos, periodRange]);

  // Filtered Bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      // Date filter
      if (filterDateMode === 'today' && b.date !== todayStr) return false;
      if (filterDateMode === 'tomorrow' && b.date !== tomorrowStr) return false;
      if (filterDateMode === 'custom' && customFilterDate && b.date !== customFilterDate) return false;

      // Status filter
      if (statusFilter === 'confirmed' && b.status !== 'confirmed') return false;
      if (statusFilter === 'completed' && b.status !== 'completed') return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = b.customerName.toLowerCase().includes(q);
        const matchesPhone = b.customerPhone.includes(q);
        const matchesService = b.serviceName.toLowerCase().includes(q);
        if (!matchesName && !matchesPhone && !matchesService) return false;
      }

      return true;
    }).sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.time.localeCompare(b.time);
    });
  }, [bookings, filterDateMode, todayStr, tomorrowStr, customFilterDate, statusFilter, searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md overflow-y-auto">
      
      {/* Toast feedback */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-gold-400 to-gold-500 text-black font-extrabold px-5 py-3 rounded-2xl shadow-gold-glow flex items-center gap-2.5 text-xs sm:text-sm animate-in fade-in slide-in-from-top-4">
          <CheckCircle className="w-5 h-5 stroke-[2.5]" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="relative w-full max-w-4xl bg-[#121215] border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[94vh]">
        
        {/* Header Bar */}
        <div className="px-5 py-4 border-b border-zinc-800/90 bg-[#16161B] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400 shadow-sm">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base sm:text-lg text-white flex items-center gap-2">
                <span>Painel do Barbeiro</span>
                {isAuthenticated && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    Sessão Ativa
                  </span>
                )}
              </h2>
              <p className="text-xs text-zinc-400">
                {BUSINESS_INFO.name} • Gestão Exclusiva
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setIsAuthenticated(false); setAdminPin('');
                  setPinInput('');
                  showToast('Sessão encerrada com segurança');
                }}
                className="px-3 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 text-zinc-400 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title="Bloquear Painel"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Bloquear</span>
              </button>
            )}

            <button
              onClick={onClose}
              type="button"
              className="w-9 h-9 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        {!isAuthenticated ? (
          /* Secure Keypad / PIN Screen (NO PIN REVEALED ON SCREEN) */
          <div className="p-6 sm:p-10 text-center max-w-sm mx-auto my-auto w-full">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-b from-zinc-900 to-[#18181F] border border-zinc-800 flex items-center justify-center text-gold-400 mb-5 shadow-inner">
              <ShieldAlert className="w-8 h-8" />
            </div>
            
            <h3 className="text-xl sm:text-2xl font-black text-white mb-1.5 tracking-tight">
              Acesso Exclusivo
            </h3>
            <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
              Digite seu PIN de 4 dígitos para gerenciar a agenda, clientes e horários da barbearia.
            </p>

            {/* PIN Dots Display */}
            <div 
              key={shakeKey} 
              className={`flex items-center justify-center gap-4 mb-6 ${pinError ? 'animate-bounce' : ''}`}
            >
              {[0, 1, 2, 3].map((idx) => {
                const filled = pinInput.length > idx;
                return (
                  <div
                    key={idx}
                    className={`w-4 h-4 rounded-full transition-all duration-200 ${
                      filled
                        ? 'bg-gold-400 shadow-gold-sm scale-110'
                        : 'bg-zinc-800 border border-zinc-700'
                    }`}
                  />
                );
              })}
            </div>

            {pinError && (
              <p className="text-xs text-red-400 font-bold mb-4 bg-red-950/20 py-1.5 px-3 rounded-lg border border-red-500/30">
                {pinError}
              </p>
            )}

            {/* Tactile Keypad */}
            <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto mb-4 select-none">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleKeypadPress(digit)}
                  className="h-14 rounded-2xl bg-[#18181E] hover:bg-zinc-800 active:bg-gold-500 active:text-black border border-zinc-800 text-white font-bold text-xl flex items-center justify-center transition-all duration-150 active:scale-95 shadow-sm"
                >
                  {digit}
                </button>
              ))}

              <button
                type="button"
                onClick={handleClearPin}
                className="h-14 rounded-2xl bg-[#141418] hover:bg-zinc-800 border border-zinc-800/80 text-zinc-400 hover:text-white font-semibold text-xs flex items-center justify-center transition-all active:scale-95"
              >
                Limpar
              </button>

              <button
                type="button"
                onClick={() => handleKeypadPress('0')}
                className="h-14 rounded-2xl bg-[#18181E] hover:bg-zinc-800 active:bg-gold-500 active:text-black border border-zinc-800 text-white font-bold text-xl flex items-center justify-center transition-all duration-150 active:scale-95 shadow-sm"
              >
                0
              </button>

              <button
                type="button"
                onClick={handleBackspace}
                className="h-14 rounded-2xl bg-[#141418] hover:bg-zinc-800 border border-zinc-800/80 text-zinc-400 hover:text-white font-semibold text-xs flex items-center justify-center transition-all active:scale-95"
              >
                Apagar
              </button>
            </div>

          </div>
        ) : (
          /* Authenticated Dashboard */
          <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
            
            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#18181D] border border-zinc-800/90 rounded-2xl p-4">
                <span className="text-[11px] uppercase font-bold text-zinc-400 block mb-1">
                  Agendamentos Hoje
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-black text-white">
                    {todayBookings.length}
                  </span>
                  <span className="text-xs text-zinc-400">clientes</span>
                </div>
              </div>

              <div className="bg-[#18181D] border border-zinc-800/90 rounded-2xl p-4">
                <span className="text-[11px] uppercase font-bold text-zinc-400 block mb-1">
                  Faturamento Previsto
                </span>
                <span className="text-2xl sm:text-3xl font-black text-gold-400">
                  {formatCurrency(todayRevenue)}
                </span>
              </div>

              <div className="bg-[#18181D] border border-zinc-800/90 rounded-2xl p-4">
                <span className="text-[11px] uppercase font-bold text-zinc-400 block mb-1">
                  Atendimentos Concluídos
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-black text-emerald-400">
                    {todayCompleted}
                  </span>
                  <span className="text-xs text-zinc-400">de {todayBookings.length}</span>
                </div>
              </div>

              <div className="bg-[#18181D] border border-zinc-800/90 rounded-2xl p-4 flex flex-col justify-between">
                <span className="text-[11px] uppercase font-bold text-zinc-400 block mb-1">
                  Horário de Hoje
                </span>
                <span className="text-xs font-bold text-zinc-300">
                  Seg–Sáb: 10h–13h • 14h–20h · Dom: 10h–14h
                </span>
              </div>
            </div>

            {/* Resumo por período: cortes feitos e faturamento */}
            <div className="bg-[#18181D] border border-zinc-800/90 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] uppercase font-bold text-zinc-400">
                  Resumo — {periodRange.label}
                </span>
                <div className="flex gap-1 bg-zinc-900 rounded-xl p-1 border border-zinc-800">
                  {([['week', 'Semana'], ['month', 'Mês'], ['year', 'Ano']] as const).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSummaryPeriod(key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        summaryPeriod === key ? 'bg-gold-500 text-black' : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <span className="text-[11px] uppercase font-bold text-zinc-400 block mb-1">Cortes feitos</span>
                  <span className="text-2xl font-black text-emerald-400">{periodSummary.completedCount}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase font-bold text-zinc-400 block mb-1">Faturado</span>
                  <span className="text-2xl font-black text-gold-400">{formatCurrency(periodSummary.revenue)}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase font-bold text-zinc-400 block mb-1">A receber</span>
                  <span className="text-2xl font-black text-zinc-200">{formatCurrency(periodSummary.pending)}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase font-bold text-zinc-400 block mb-1">Clientes atendidos</span>
                  <span className="text-2xl font-black text-white">{periodSummary.clients}</span>
                </div>
              </div>

              {periodSummary.services.length > 0 && (
                <div>
                  <span className="text-[11px] uppercase font-bold text-zinc-400 block mb-2">Por serviço (concluídos)</span>
                  <ul className="divide-y divide-zinc-800/80">
                    {periodSummary.services.map((s) => (
                      <li key={s.name} className="flex items-center justify-between py-2 text-sm">
                        <span className="text-zinc-200">
                          {s.name} <span className="text-zinc-500">× {s.count}</span>
                        </span>
                        <span className="font-bold text-gold-400">{formatCurrency(s.total)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Atendimentos realizados: lançar, editar e apagar */}
            <div className="bg-[#18181D] border border-zinc-800/90 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] uppercase font-bold text-zinc-400">
                  Atendimentos — {periodRange.label}
                </span>
                {!atForm && (
                  <button
                    type="button"
                    onClick={openNewAtendimento}
                    className="px-3 py-2 rounded-xl bg-gold-500 text-black text-xs font-bold"
                  >
                    + Lançar atendimento
                  </button>
                )}
              </div>

              {atForm && (
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 space-y-3">
                  <span className="text-xs font-bold text-zinc-300">
                    {atForm.id ? 'Editar atendimento' : 'Novo atendimento'}
                  </span>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
                      Data
                      <input
                        type="date"
                        value={atForm.date}
                        onChange={(e) => setAtForm({ ...atForm, date: e.target.value, bookingId: '' })}
                        className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500"
                      />
                    </label>

                    <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
                      Horário
                      <input
                        type="time"
                        value={atForm.time}
                        onChange={(e) => setAtForm({ ...atForm, time: e.target.value })}
                        className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500"
                      />
                    </label>

                    <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
                      Barbeiro
                      <input
                        type="text"
                        value={atForm.barber}
                        onChange={(e) => setAtForm({ ...atForm, barber: e.target.value })}
                        className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500"
                      />
                    </label>

                    <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
                      Serviço
                      <select
                        value={atForm.service}
                        onChange={(e) => {
                          const svc = BARBERSHOP_SERVICES.find((s) => s.name === e.target.value);
                          setAtForm({
                            ...atForm,
                            service: e.target.value,
                            price: !atForm.id && svc ? String(svc.price) : atForm.price,
                          });
                        }}
                        className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500"
                      >
                        {BARBERSHOP_SERVICES.map((s) => (
                          <option key={s.id} value={s.name}>{s.name}</option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
                      Valor (R$)
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={atForm.price}
                        onChange={(e) => setAtForm({ ...atForm, price: e.target.value })}
                        className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500"
                      />
                    </label>

                    <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
                      Cliente (opcional)
                      <input
                        type="text"
                        value={atForm.customerName}
                        disabled={Boolean(atForm.bookingId)}
                        onChange={(e) => setAtForm({ ...atForm, customerName: e.target.value })}
                        className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500 disabled:opacity-60"
                      />
                    </label>

                    <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
                      Agendamento do dia
                      <select
                        value={atForm.bookingId}
                        disabled={Boolean(atForm.id)}
                        onChange={(e) => {
                          const picked = bookings.find((b) => b.id === e.target.value);
                          setAtForm({
                            ...atForm,
                            bookingId: e.target.value,
                            customerName: picked ? picked.customerName : atForm.customerName,
                          });
                        }}
                        className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-500 disabled:opacity-60"
                      >
                        <option value="">Avulso (sem agendamento)</option>
                        {bookings
                          .filter((b) => b.date === atForm.date && b.status !== 'cancelled')
                          .map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.time} · {b.customerName} · {b.serviceName}
                            </option>
                          ))}
                      </select>
                    </label>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setAtForm(null)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-300 hover:text-white"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveAtendimento}
                      className="px-4 py-2 rounded-xl bg-gold-500 text-black text-xs font-bold"
                    >
                      Salvar atendimento
                    </button>
                  </div>
                </div>
              )}

              {periodAtendimentos.length === 0 ? (
                <p className="text-xs text-zinc-500 italic">Nenhum atendimento lançado neste período.</p>
              ) : (
                <ul className="divide-y divide-zinc-800/80">
                  {periodAtendimentos.map((a) => (
                    <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                      <div className="flex flex-col">
                        <span className="text-zinc-100 font-semibold">{a.service}</span>
                        <span className="text-xs text-zinc-400">
                          {formatShortDateWithWeek(a.date)} · {a.time} · {a.barber}
                          {a.customerName ? ` · Cliente: ${a.customerName}` : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-gold-400">{formatCurrency(a.price)}</span>
                        <button
                          type="button"
                          onClick={() => openEditAtendimento(a)}
                          className="text-xs font-bold text-zinc-300 hover:text-white"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAtendimento(a)}
                          className="text-xs font-bold text-red-400 hover:text-red-300"
                        >
                          Apagar
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <p className="text-[11px] text-zinc-500">
                Agendamentos concluídos antes desta atualização entram no resumo, mas não aparecem nesta lista.
              </p>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap border-b border-zinc-800 gap-4 sm:gap-6">
              <button
                type="button"
                onClick={() => setActiveTab('bookings')}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === 'bookings'
                    ? 'border-gold-500 text-gold-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Lista de Agendamentos ({bookings.filter(b => b.status !== 'cancelled').length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('quick_booking')}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === 'quick_booking'
                    ? 'border-gold-500 text-gold-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>Novo Agendamento Rápido</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('block_tool')}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === 'block_tool'
                    ? 'border-gold-500 text-gold-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Ban className="w-4 h-4" />
                <span>Bloquear Horários ({blockedSlots.length})</span>
              </button>
            </div>

            {activeTab === 'bookings' && (
              <>
                {/* Search & Filter Controls */}
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                  
                  {/* Date Filter Pills */}
                  <div className="flex flex-wrap items-center gap-1.5 bg-zinc-900/90 p-1.5 rounded-2xl border border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setFilterDateMode('today')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        filterDateMode === 'today'
                          ? 'bg-gold-500 text-black shadow-sm'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Hoje
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterDateMode('tomorrow')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        filterDateMode === 'tomorrow'
                          ? 'bg-gold-500 text-black shadow-sm'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Amanhã
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterDateMode('all')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        filterDateMode === 'all'
                          ? 'bg-gold-500 text-black shadow-sm'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Todos
                    </button>
                    
                    {/* Custom Date Input */}
                    <div className="flex items-center gap-1 pl-1 border-l border-zinc-800">
                      <input
                        type="date"
                        value={customFilterDate}
                        onChange={(e) => {
                          setCustomFilterDate(e.target.value);
                          setFilterDateMode('custom');
                        }}
                        className="bg-transparent text-xs text-zinc-300 focus:outline-none px-2 py-1"
                        title="Filtrar por data específica"
                      />
                    </div>
                  </div>

                  {/* Status & Search */}
                  <div className="flex items-center gap-2">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as any)}
                      className="bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 rounded-xl px-3 py-2.5 focus:outline-none focus:border-gold-500"
                    >
                      <option value="all">Todos os Status</option>
                      <option value="confirmed">Confirmados</option>
                      <option value="completed">Concluídos</option>
                    </select>

                    <div className="relative flex-1 sm:w-64">
                      <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Buscar cliente ou fone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-gold-500"
                      />
                    </div>
                  </div>

                </div>

                {/* Bookings List */}
                {filteredBookings.length === 0 ? (
                  <div className="text-center py-14 bg-zinc-900/40 rounded-3xl border border-dashed border-zinc-800">
                    <Calendar className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
                    <p className="text-sm font-bold text-zinc-300">
                      Nenhum agendamento encontrado para este filtro.
                    </p>
                    <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
                      Alterne os filtros acima ou cadastre um novo cliente na aba "Novo Agendamento Rápido".
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredBookings.map((b) => {
                      const cleanPhone = cleanPhoneNumber(b.customerPhone);
                      const isCancelled = b.status === 'cancelled';
                      const isCompleted = b.status === 'completed';

                      return (
                        <div
                          key={b.id}
                          className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                            isCancelled
                              ? 'bg-red-950/10 border-red-900/30 opacity-60'
                              : isCompleted
                              ? 'bg-emerald-950/10 border-emerald-900/30'
                              : 'bg-[#16161B] border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          {/* Client and Service Info */}
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="font-extrabold text-base text-white">
                                {b.customerName}
                              </span>
                              
                              {isCompleted && (
                                <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                  Concluído
                                </span>
                              )}
                              {isCancelled && (
                                <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/30">
                                  Cancelado
                                </span>
                              )}
                              {!isCompleted && !isCancelled && (
                                <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-gold-500/10 text-gold-400 border border-gold-500/30">
                                  Confirmado
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                              <span className="flex items-center gap-1 font-bold text-gold-400">
                                <Clock className="w-3.5 h-3.5" />
                                {b.time} ({b.serviceDuration} min)
                              </span>
                              <span>•</span>
                              <span className="text-zinc-300 font-medium">{b.date}</span>
                              <span>•</span>
                              <span className="text-zinc-200 font-semibold">{b.serviceName}</span>
                              <span>•</span>
                              <span className="font-extrabold text-gold-400">{formatCurrency(b.servicePrice)}</span>
                            </div>

                            {/* WhatsApp & Copy Phone */}
                            <div className="flex items-center gap-3 pt-1 text-xs">
                              <a
                                href={`https://wa.me/55${cleanPhone}?text=Olá%20${encodeURIComponent(b.customerName)},%20aqui%20é%20da%20Barbearia%20Sales%20Hair%20Style!`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-medium hover:underline"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                <span>{b.customerPhone} (Conversar no WhatsApp)</span>
                                <ExternalLink className="w-3 h-3 opacity-70" />
                              </a>

                              <button
                                type="button"
                                onClick={() => handleCopyPhone(b.customerPhone, b.id)}
                                className="text-zinc-500 hover:text-zinc-300 p-1 rounded transition-colors"
                                title="Copiar Telefone"
                              >
                                {copiedId === b.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>

                            {b.notes && (
                              <p className="text-[11px] text-zinc-400 italic pt-0.5">
                                Obs: "{b.notes}"
                              </p>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-2 self-end md:self-center">
                            {!isCompleted && !isCancelled && (
                              <button
                                type="button"
                                onClick={() => handleMarkCompleted(b.id)}
                                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all flex items-center gap-1.5 active:scale-95"
                                title="Marcar atendimento como concluído"
                              >
                                <CheckCircle className="w-4 h-4" />
                                <span>Concluir</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleCancelAndDeleteBooking(b.id, b.customerName)}
                              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all flex items-center gap-1.5 active:scale-95"
                              title="Cancelar e liberar imediatamente o horário no site"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>Liberar Horário</span>
                            </button>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* Tab: Novo Agendamento Rápido */}
            {activeTab === 'quick_booking' && (
              <div className="bg-[#16161B] border border-zinc-800 rounded-3xl p-6 max-w-xl mx-auto">
                <h4 className="font-extrabold text-base sm:text-lg text-white mb-1 flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 text-gold-400" />
                  Novo Agendamento pelo Barbeiro
                </h4>
                <p className="text-xs text-zinc-400 mb-6">
                  Cadastre clientes que ligaram ou compareceram presencialmente para ocupar o horário no site.
                </p>

                <form onSubmit={handleQuickAddBooking} className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase font-bold text-zinc-300 mb-1.5">
                      Nome do Cliente *
                    </label>
                    <input
                      type="text"
                      value={quickName}
                      onChange={(e) => setQuickName(e.target.value)}
                      placeholder="Ex: Marcos Souza"
                      className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-gold-500"
                    />
                    {quickErrors.name && (
                      <p className="text-xs text-red-400 mt-1">{quickErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold text-zinc-300 mb-1.5">
                      WhatsApp com DDD *
                    </label>
                    <input
                      type="tel"
                      value={quickPhone}
                      onChange={(e) => setQuickPhone(formatPhoneNumber(e.target.value))}
                      placeholder="(15) 99860-6345"
                      className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-gold-500"
                    />
                    {quickErrors.phone && (
                      <p className="text-xs text-red-400 mt-1">{quickErrors.phone}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs uppercase font-bold text-zinc-300 mb-1.5">
                        Serviço
                      </label>
                      <select
                        value={quickServiceId}
                        onChange={(e) => setQuickServiceId(e.target.value)}
                        className="w-full px-3 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500"
                      >
                        {BARBERSHOP_SERVICES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.durationMinutes}m) - {formatCurrency(s.price)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs uppercase font-bold text-zinc-300 mb-1.5">
                        Data
                      </label>
                      <input
                        type="date"
                        value={quickDate}
                        onChange={(e) => setQuickDate(e.target.value)}
                        className="w-full px-3 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase font-bold text-zinc-300 mb-1.5">
                        Horário
                      </label>
                      <select
                        value={quickTime}
                        onChange={(e) => setQuickTime(e.target.value)}
                        className="w-full px-3 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500"
                      >
{ADMIN_START_TIMES.map((t) => (
  <option key={t} value={t}>{t}</option>
))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-4 py-3.5 rounded-2xl font-bold text-sm bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-300 hover:to-gold-500 text-black shadow-gold-sm transition-all active:scale-98"
                  >
                    Confirmar e Ocupar Horário
                  </button>
                </form>
              </div>
            )}

            {/* Tab: Bloqueio Manual */}
            {activeTab === 'block_tool' && (
              <div className="space-y-6">
                <div className="bg-[#16161B] border border-zinc-800 rounded-3xl p-6">
                  <h4 className="font-extrabold text-base sm:text-lg text-white mb-2 flex items-center gap-2">
                    <Ban className="w-5 h-5 text-gold-400" />
                    Bloquear ou Desbloquear Horário Específico
                  </h4>
                  <p className="text-xs text-zinc-400 mb-5 leading-relaxed">
                    Precisa fazer um intervalo ou tem um compromisso pessoal? Bloqueie um horário específico para que nenhum cliente possa agendá-lo no site.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] uppercase font-bold text-zinc-400 mb-1.5">
                        Data
                      </label>
                      <input
                        type="date"
                        value={blockDate}
                        onChange={(e) => setBlockDate(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase font-bold text-zinc-400 mb-1.5">
                        Horário (10:00 - 19:30)
                      </label>
                      <select
                        value={blockTime}
                        onChange={(e) => setBlockTime(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                      >
{ADMIN_START_TIMES.map((t) => (
  <option key={t} value={t}>{t}</option>
))}
                      </select>
                    </div>

                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => handleToggleBlock(blockDate, blockTime)}
                        className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-gold-500 hover:bg-gold-400 text-black transition-colors"
                      >
                        Alternar Bloqueio
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <h5 className="font-bold text-xs uppercase tracking-wider text-zinc-400 mb-3">
                    Horários Bloqueados Manualmente ({blockedSlots.length})
                  </h5>
                  {blockedSlots.length === 0 ? (
                    <p className="text-xs text-zinc-500 italic bg-zinc-900/40 p-4 rounded-2xl border border-zinc-800">
                      Nenhum horário bloqueado manualmente no momento.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {blockedSlots.map((slot) => (
                        <div
                          key={slot.id}
                          className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-xs"
                        >
                          <div>
                            <span className="font-bold text-white block">
                              {slot.date} às {slot.time}
                            </span>
                            <span className="text-[10px] text-zinc-500">
                              {slot.reason || 'Bloqueio manual'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleBlock(slot.date, slot.time)}
                            className="text-xs text-red-400 hover:text-red-300 font-bold px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 transition-colors"
                          >
                            Desbloquear
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        )}

        {/* Footer info bar */}
        <div className="px-5 py-3 border-t border-zinc-800 bg-[#16161B] flex items-center justify-between text-xs text-zinc-500">
          <span>Sales Hair Style Management</span>
          <button
            onClick={() => {
              setIsAuthenticated(false); setAdminPin('');
              onClose();
            }}
            className="text-zinc-400 hover:text-white transition-colors"
          >
            Fechar Painel
          </button>
        </div>

      </div>
    </div>
  );
};
