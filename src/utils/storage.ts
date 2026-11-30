import type { Booking, BlockedSlot } from '../types';
import { BUSINESS_INFO } from '../constants/business';

const STORAGE_KEYS = {
  BOOKINGS: 'sales_hair_style_bookings_v1',
  BLOCKED_SLOTS: 'sales_hair_style_blocked_slots_v1',
};

// Seed realistic initial appointments if storage is empty
function getInitialSeedBookings(): Booking[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const todayStr = `${year}-${month}-${day}`;

  const tomorrow = new Date();
  tomorrow.setDate(now.getDate() + 1);
  const tomYear = tomorrow.getFullYear();
  const tomMonth = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const tomDay = String(tomorrow.getDate()).padStart(2, '0');
  const tomorrowStr = `${tomYear}-${tomMonth}-${tomDay}`;

  return [
    {
      id: 'demo-1',
      customerName: 'Lucas Oliveira',
      customerPhone: '(15) 99781-4422',
      serviceId: 'cabelo-barba',
      serviceName: 'Cabelo + Barba',
      servicePrice: 50,
      serviceDuration: 60,
      date: todayStr,
      time: '15:00',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    },
    {
      id: 'demo-2',
      customerName: 'Matheus Fernandes',
      customerPhone: '(15) 99123-8899',
      serviceId: 'cabelo',
      serviceName: 'Cabelo',
      servicePrice: 35,
      serviceDuration: 30,
      date: todayStr,
      time: '17:30',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    {
      id: 'demo-3',
      customerName: 'Gabriel Santos',
      customerPhone: '(15) 98844-1122',
      serviceId: 'platinado',
      serviceName: 'Platinado',
      servicePrice: 80,
      serviceDuration: 120,
      date: tomorrowStr,
      time: '14:30',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    },
    {
      id: 'demo-4',
      customerName: 'Rodrigo Lima',
      customerPhone: '(15) 99655-3344',
      serviceId: 'barba',
      serviceName: 'Barba',
      servicePrice: 20,
      serviceDuration: 30,
      date: tomorrowStr,
      time: '10:00',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    },
  ];
}

export function loadBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    if (!raw) {
      const initial = getInitialSeedBookings();
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Erro ao carregar agendamentos:', e);
    return [];
  }
}

export function saveBooking(booking: Booking): void {
  const current = loadBookings();
  const updated = [booking, ...current];
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
  window.dispatchEvent(new Event('sales-bookings-updated'));
}

export function updateBookingStatus(id: string, status: Booking['status']): void {
  const current = loadBookings();
  const updated = current.map(b => (b.id === id ? { ...b, status } : b));
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
  window.dispatchEvent(new Event('sales-bookings-updated'));
}

export function deleteBooking(id: string): void {
  const current = loadBookings();
  const updated = current.filter(b => b.id !== id);
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
  window.dispatchEvent(new Event('sales-bookings-updated'));
}

export function loadBlockedSlots(): BlockedSlot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BLOCKED_SLOTS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Erro ao carregar horários bloqueados:', e);
    return [];
  }
}

export function toggleBlockSlot(date: string, time: string, reason?: string): boolean {
  const current = loadBlockedSlots();
  const existingIndex = current.findIndex(b => b.date === date && b.time === time);

  let updated: BlockedSlot[];
  let isNowBlocked: boolean;

  if (existingIndex >= 0) {
    // Unblock
    updated = current.filter((_, idx) => idx !== existingIndex);
    isNowBlocked = false;
  } else {
    // Block
    const newBlock: BlockedSlot = {
      id: `block-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      date,
      time,
      reason: reason || 'Bloqueio manual do barbeiro',
      createdAt: new Date().toISOString(),
    };
    updated = [...current, newBlock];
    isNowBlocked = true;
  }

  localStorage.setItem(STORAGE_KEYS.BLOCKED_SLOTS, JSON.stringify(updated));
  window.dispatchEvent(new Event('sales-bookings-updated'));
  return isNowBlocked;
}

export function getAdminPin(): string {
  return BUSINESS_INFO.adminPin;
}
