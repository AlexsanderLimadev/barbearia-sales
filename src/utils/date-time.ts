import type { DayOption, OperationalStatus, TimeSlot, Booking, BlockedSlot } from '../types';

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

    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, '0');
    const day = String(targetDate.getDate()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}`;

    days.push({
      date: targetDate,
      dateString,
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

export function getOperatingStatus(): OperationalStatus {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const morningStart = 8 * 60; // 08:00 = 480
  const morningEnd = 12 * 60;   // 12:00 = 720
  const afternoonStart = 14 * 60; // 14:00 = 840
  const nightEnd = 23 * 60;     // 23:00 = 1380

  if (currentMinutes >= morningStart && currentMinutes < morningEnd) {
    return {
      isOpen: true,
      isLunch: false,
      isClosed: false,
      statusLabel: 'Aberto agora',
      statusDetail: 'Intervalo às 12:00',
      colorClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    };
  }

  if (currentMinutes >= morningEnd && currentMinutes < afternoonStart) {
    return {
      isOpen: false,
      isLunch: true,
      isClosed: false,
      statusLabel: 'Intervalo de almoço',
      statusDetail: 'Retorna às 14:00',
      colorClass: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    };
  }

  if (currentMinutes >= afternoonStart && currentMinutes < nightEnd) {
    return {
      isOpen: true,
      isLunch: false,
      isClosed: false,
      statusLabel: 'Aberto agora',
      statusDetail: 'Fecha às 23:00',
      colorClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    };
  }

  return {
    isOpen: false,
    isLunch: false,
    isClosed: true,
    statusLabel: 'Fechado agora',
    statusDetail: 'Abre amanhã às 08:00',
    colorClass: 'text-zinc-400 bg-zinc-800/60 border-zinc-700/50',
  };
}

export function generateAvailableTimeSlots(
  selectedDateStr: string,
  serviceDurationMinutes: number,
  existingBookings: Booking[],
  blockedSlots: BlockedSlot[]
): { morning: TimeSlot[]; afternoonNight: TimeSlot[] } {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const todayStr = `${year}-${month}-${day}`;
  const isSelectedToday = selectedDateStr === todayStr;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Morning candidates: 08:00 to 11:30 step 30
  const morningStarts = [
    '08:00', '08:30', '09:00', '09:30',
    '10:00', '10:30', '11:00', '11:30'
  ];

  // Afternoon & Night candidates: 14:00 to 22:30 step 30
  const afternoonNightStarts = [
    '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30',
    '18:00', '18:30', '19:00', '19:30',
    '20:00', '20:30', '21:00', '21:30',
    '22:00', '22:30'
  ];

  // Active bookings for the selected date (excluding cancelled)
  const activeBookingsForDate = existingBookings.filter(
    b => b.date === selectedDateStr && b.status !== 'cancelled'
  );

  // Blocked slots for the date
  const blockedForDate = blockedSlots.filter(
    b => b.date === selectedDateStr
  );

  function evaluateSlot(
    startTimeStr: string,
    maxShiftEndMinutes: number,
    shiftLimitReason: 'lunch_conflict' | 'closing_conflict'
  ): TimeSlot {
    const slotStartMin = parseTimeToMinutes(startTimeStr);
    const slotEndMin = slotStartMin + serviceDurationMinutes;

    // 1. Check if slot would exceed the shift boundary
    if (slotEndMin > maxShiftEndMinutes) {
      return {
        time: startTimeStr,
        available: false,
        disabledReason: shiftLimitReason,
      };
    }

    // 2. Check if time has already passed today
    if (isSelectedToday && slotStartMin <= currentMinutes) {
      return {
        time: startTimeStr,
        available: false,
        disabledReason: 'past',
      };
    }

    // 3. Check for manual admin blocks that overlap
    const hasAdminBlock = blockedForDate.some(blocked => {
      const bMin = parseTimeToMinutes(blocked.time);
      return slotStartMin < bMin + 30 && slotEndMin > bMin;
    });

    if (hasAdminBlock) {
      return {
        time: startTimeStr,
        available: false,
        disabledReason: 'blocked',
      };
    }

    // 4. Check for overlap with existing bookings
    const hasBookingConflict = activeBookingsForDate.some(booking => {
      const bStartMin = parseTimeToMinutes(booking.time);
      const bEndMin = bStartMin + (booking.serviceDuration || 30);
      return slotStartMin < bEndMin && slotEndMin > bStartMin;
    });

    if (hasBookingConflict) {
      return {
        time: startTimeStr,
        available: false,
        disabledReason: 'booked',
      };
    }

    return {
      time: startTimeStr,
      available: true,
    };
  }

  const morning = morningStarts.map(time =>
    evaluateSlot(time, 12 * 60, 'lunch_conflict')
  );

  const afternoonNight = afternoonNightStarts.map(time =>
    evaluateSlot(time, 23 * 60, 'closing_conflict')
  );

  return { morning, afternoonNight };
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
