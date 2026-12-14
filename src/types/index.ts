export interface Service {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
  description?: string;
  iconName: 'scissors' | 'razor' | 'sparkles' | 'ruler' | 'crown' | 'droplets' | 'eye' | 'sun';
  badge?: string;
}

/** Motivo pelo qual um horário (ou um serviço naquele horário) não pode ser agendado. */
export type UnavailableReason = 'past' | 'closed' | 'shift_limit' | 'blocked' | 'booked';

export interface TimeSlot {
  time: string; // "10:00", "10:30", etc.
  available: boolean;
  disabledReason?: UnavailableReason;
}

export interface ShiftSlots {
  shift: { start: string; end: string };
  slots: TimeSlot[];
}

export interface DayOption {
  date: Date;
  dateString: string; // YYYY-MM-DD
  dayOfWeekShort: string; // "Seg", "Ter", etc.
  dayOfMonth: number;
  monthShort: string;
  isToday: boolean;
  isTomorrow: boolean;
}

export type BookingStatus = 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  serviceDuration: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: BookingStatus;
  createdAt: string;
  notes?: string;
}

export interface BlockedSlot {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  reason?: string;
  createdAt: string;
}

export interface OperationalStatus {
  isOpen: boolean;
  isLunch: boolean;
  isClosed: boolean;
  statusLabel: string;
  statusDetail: string;
  colorClass: string;
}
