import type {
  DayOption,
  OperationalStatus,
  TimeSlot,
  UnavailableReason,
  ShiftSlots,
  BookingStatus,
} from '../types';
import { BARBERSHOP_SERVICES } from '../constants/services';
import {
  WEEKDAY_SHIFTS,
  SLOT_STEP_MINUTES,
  getShiftsForDayOfWeek,
  type Shift,
} from '../constants/schedule';

/** Menor duração entre os serviços: usada para listar horários antes de escolher o serviço */
export const MIN_SERVICE_DURATION = Math.min(...BARBERSHOP_SERVICES.map((s) => s.durationMinutes));

/** Só o necessário para checar conflitos: nenhum dado pessoal */
export interface AvailabilityContext {
  bookings: { date: string; time: string; serviceDuration: number; status: BookingStatus }[];
  blockedSlots: { date: string; time: string }[];
  now?: Date;
}

export function toDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDayOfWeekFromDateString(dateStr: string): number {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day).getDay();
}

export function getShiftsForDate(dateStr: string): Shift[] {
  return getShiftsForDayOfWeek(getDayOfWeekFromDateString(dateStr));
}

export function getNextDays(daysCount = 14): DayOption[] {
  const days: DayOption[] = [];
  const now = new Date();

  const weekDayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const monthNames = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
  ];

  for (let i = 0; i < daysCount; i++) {
    const targetDate = new Date();
    targetDate.setDate(now.getDate() + i);

    days.push({
      date: targetDate,
      dateString: toDateString(targetDate),
      dayOfWeekShort: weekDayNames[targetDate.getDay()],
      dayOfMonth: targetDate.getDate(),
      monthShort: monthNames[targetDate.getMonth()],
      isToday: i === 0,
      isTomorrow: i === 1,
    });
  }

  return days;
}

export function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

export function formatMinutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getOperatingStatus(now: Date = new Date()): OperationalStatus {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const shifts = getShiftsForDayOfWeek(now.getDay());
  const first = shifts[0];
  const last = shifts[shifts.length - 1];

  const current = shifts.find(
    (s) => minutes >= parseTimeToMinutes(s.start) && minutes < parseTimeToMinutes(s.end)
  );

  if (current) {
    const isLastShift = current === last;
    return {
      isOpen: true,
      isLunch: false,
      isClosed: false,
      statusLabel: 'Aberto agora',
      statusDetail: isLastShift ? `Fecha às ${current.end}` : `Intervalo às ${current.end}`,
      colorClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    };
  }

  const next = shifts.find((s) => parseTimeToMinutes(s.start) > minutes);

  // Entre dois turnos (almoço)
  if (next && next !== first) {
    return {
      isOpen: false,
      isLunch: true,
      isClosed: false,
      statusLabel: 'Intervalo de almoço',
      statusDetail: `Retorna às ${next.start}`,
      colorClass: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    };
  }

  // Antes da abertura de hoje
  if (next && next === first) {
    return {
      isOpen: false,
      isLunch: false,
      isClosed: true,
      statusLabel: 'Fechado agora',
      statusDetail: `Abre hoje às ${first.start}`,
      colorClass: 'text-zinc-400 bg-zinc-800/60 border-zinc-700/50',
    };
  }

  // Depois do fechamento: amanhã sempre abre às 10:00 (seg–sáb e dom)
  return {
    isOpen: false,
    isLunch: false,
    isClosed: true,
    statusLabel: 'Fechado agora',
    statusDetail: `Abre amanhã às ${WEEKDAY_SHIFTS[0].start}`,
    colorClass: 'text-zinc-400 bg-zinc-800/60 border-zinc-700/50',
  };
}

/**
 * Verifica se um atendimento que começa em `startTime` e dura `durationMinutes`
 * pode ser agendado. Retorna o motivo do bloqueio, ou null se estiver disponível.
 */
export function checkSlotAvailability(
  dateStr: string,
  startTime: string,
  durationMinutes: number,
  ctx: AvailabilityContext
): UnavailableReason | null {
  const now = ctx.now ?? new Date();
  const start = parseTimeToMinutes(startTime);
  const end = start + durationMinutes;

  const shift = getShiftsForDate(dateStr).find(
    (s) => start >= parseTimeToMinutes(s.start) && start < parseTimeToMinutes(s.end)
  );
  if (!shift) return 'closed';

  // O atendimento inteiro precisa caber no turno (ex.: 13:00 de seg–sáb não é permitido)
  if (end > parseTimeToMinutes(shift.end)) return 'shift_limit';

  if (dateStr === toDateString(now) && start <= now.getHours() * 60 + now.getMinutes()) {
    return 'past';
  }

  const isBlocked = ctx.blockedSlots.some((b) => {
    if (b.date !== dateStr) return false;
    const bStart = parseTimeToMinutes(b.time);
    return start < bStart + SLOT_STEP_MINUTES && end > bStart;
  });
  if (isBlocked) return 'blocked';

  const isBooked = ctx.bookings.some((b) => {
    if (b.date !== dateStr || b.status === 'cancelled') return false;
    const bStart = parseTimeToMinutes(b.time);
    const bEnd = bStart + (b.serviceDuration || 30);
    return start < bEnd && end > bStart;
  });
  if (isBooked) return 'booked';

  return null;
}

function buildStartTimes(shift: Shift): string[] {
  const times: string[] = [];
  const end = parseTimeToMinutes(shift.end);
  for (let m = parseTimeToMinutes(shift.start); m < end; m += SLOT_STEP_MINUTES) {
    times.push(formatMinutesToTime(m));
  }
  return times;
}

/**
 * Grade de horários de início para a data, agrupada por turno.
 * Mostra o horário se ele comporta pelo menos o serviço mais curto;
 * a checagem do serviço real acontece na etapa seguinte.
 */
export function generateAvailableTimeSlots(dateStr: string, ctx: AvailabilityContext): ShiftSlots[] {
  return getShiftsForDate(dateStr).map((shift) => ({
    shift,
    slots: buildStartTimes(shift).map((time): TimeSlot => {
      const reason = checkSlotAvailability(dateStr, time, MIN_SERVICE_DURATION, ctx);
      return reason ? { time, available: false, disabledReason: reason } : { time, available: true };
    }),
  }));
}

export function formatDatePortuguese(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  const daysOfWeek = [
    'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
    'Quinta-feira', 'Sexta-feira', 'Sábado'
  ];
  const months = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
  ];

  return `${daysOfWeek[date.getDay()]}, ${day} de ${months[date.getMonth()]}`;
}

export function formatShortDateWithWeek(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  return `${daysOfWeek[date.getDay()]}, ${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`;
}
