import { supabase } from './supabase';
import type { Booking, BlockedSlot, BookingStatus } from '../types';

/** Ocupação pública do dia: sem nome nem telefone */
export interface DayOccupancyItem {
  kind: 'booking' | 'block';
  time: string; // HH:mm
  duration: number;
}

interface BookingRow {
  id: string;
  customer_name: string;
  customer_phone: string;
  service_id: string;
  service_name: string;
  service_price: number | string;
  service_duration: number;
  booking_date: string;
  booking_time: string; // HH:mm:ss
  status: BookingStatus;
  notes: string | null;
  created_at: string;
}

interface BlockRow {
  id: string;
  slot_date: string;
  slot_time: string;
  reason: string | null;
  created_at: string;
}

export class AgendaError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

const ERROR_MESSAGES: Record<string, string> = {
  horario_ocupado: 'Esse horário acabou de ser ocupado. Escolha outro, por favor.',
  horario_bloqueado: 'Esse horário não está disponível. Escolha outro, por favor.',
  horario_passou: 'Esse horário já passou. Escolha outro, por favor.',
  fora_do_turno: 'O serviço escolhido não cabe até o fim do turno neste horário.',
  pin_invalido: 'PIN de acesso incorreto.',
  valor_invalido: 'Informe um valor válido (zero ou maior).',
  servico_obrigatorio: 'Informe o serviço realizado.',
  nao_encontrado: 'Esse atendimento não existe mais. Atualize a tela.',
};

/** Atendimento realizado: uma linha por serviço, com barbeiro, data, horário e valor */
export interface Atendimento {
  id: string;
  bookingId?: string;
  customerName?: string;
  date: string;
  time: string;
  barber: string;
  service: string;
  price: number;
}

interface AtendimentoRow {
  id: string;
  booking_id: string | null;
  cliente: string | null;
  atendimento_date: string;
  atendimento_time: string;
  barber_name: string;
  service_name: string;
  price: number | string;
}

function mapAtendimento(row: AtendimentoRow): Atendimento {
  return {
    id: row.id,
    bookingId: row.booking_id || undefined,
    customerName: row.cliente || undefined,
    date: row.atendimento_date,
    time: row.atendimento_time.slice(0, 5),
    barber: row.barber_name,
    service: row.service_name,
    price: Number(row.price),
  };
}

function toAgendaError(error: { message?: string } | null): AgendaError {
  const raw = (error?.message || '').trim();
  const code = Object.keys(ERROR_MESSAGES).find((k) => raw.includes(k)) || 'erro_geral';
  return new AgendaError(code, ERROR_MESSAGES[code] || 'Não foi possível concluir. Tente novamente.');
}

function mapBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    serviceId: row.service_id,
    serviceName: row.service_name,
    servicePrice: Number(row.service_price),
    serviceDuration: row.service_duration,
    date: row.booking_date,
    time: row.booking_time.slice(0, 5),
    status: row.status,
    createdAt: row.created_at,
    notes: row.notes || undefined,
  };
}

function mapBlock(row: BlockRow): BlockedSlot {
  return {
    id: row.id,
    date: row.slot_date,
    time: row.slot_time.slice(0, 5),
    reason: row.reason || undefined,
    createdAt: row.created_at,
  };
}

/** Ocupação pública do dia (agendamentos e bloqueios, sem dados pessoais) */
export async function fetchDayOccupancy(date: string): Promise<DayOccupancyItem[]> {
  const { data, error } = await supabase.rpc('sales_get_day_occupancy', { p_date: date });
  if (error) throw toAgendaError(error);
  return (data as { kind: 'booking' | 'block'; horario: string; duracao: number }[]).map((r) => ({
    kind: r.kind,
    time: r.horario.slice(0, 5),
    duration: r.duracao,
  }));
}

export interface NewBookingInput {
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  serviceDuration: number;
  date: string;
  time: string;
  notes?: string;
}

/** Cliente agenda; o banco revalida turno, conflito e bloqueio */
export async function createBooking(input: NewBookingInput): Promise<string> {
  const { data, error } = await supabase.rpc('sales_create_booking', {
    p_name: input.customerName,
    p_phone: input.customerPhone,
    p_service_id: input.serviceId,
    p_service_name: input.serviceName,
    p_price: input.servicePrice,
    p_duration: input.serviceDuration,
    p_date: input.date,
    p_time: input.time,
    p_notes: input.notes ?? null,
  });
  if (error) throw toAgendaError(error);
  return data as string;
}

// ---- Painel do barbeiro: todas as chamadas exigem o PIN ----

export async function adminListBookings(pin: string): Promise<Booking[]> {
  const { data, error } = await supabase.rpc('sales_admin_list_bookings', { p_pin: pin });
  if (error) throw toAgendaError(error);
  return (data as BookingRow[]).map(mapBooking);
}

export async function adminListBlocks(pin: string): Promise<BlockedSlot[]> {
  const { data, error } = await supabase.rpc('sales_admin_list_blocks', { p_pin: pin });
  if (error) throw toAgendaError(error);
  return (data as BlockRow[]).map(mapBlock);
}

export async function adminSetStatus(pin: string, id: string, status: BookingStatus): Promise<void> {
  const { error } = await supabase.rpc('sales_admin_set_status', { p_pin: pin, p_id: id, p_status: status });
  if (error) throw toAgendaError(error);
}

export async function adminDeleteBooking(pin: string, id: string): Promise<void> {
  const { error } = await supabase.rpc('sales_admin_delete_booking', { p_pin: pin, p_id: id });
  if (error) throw toAgendaError(error);
}

export async function adminCreateBooking(pin: string, input: NewBookingInput): Promise<void> {
  const { error } = await supabase.rpc('sales_admin_create_booking', {
    p_pin: pin,
    p_name: input.customerName,
    p_phone: input.customerPhone,
    p_service_id: input.serviceId,
    p_service_name: input.serviceName,
    p_price: input.servicePrice,
    p_duration: input.serviceDuration,
    p_date: input.date,
    p_time: input.time,
    p_notes: input.notes ?? null,
  });
  if (error) throw toAgendaError(error);
}

/** Retorna true se o horário ficou bloqueado */
export async function adminToggleBlock(pin: string, date: string, time: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('sales_admin_toggle_block', {
    p_pin: pin,
    p_date: date,
    p_time: time,
    p_reason: null,
  });
  if (error) throw toAgendaError(error);
  return Boolean(data);
}

// ---- Atendimentos realizados (lançamentos do barbeiro) ----

export async function adminListAtendimentos(pin: string): Promise<Atendimento[]> {
  const { data, error } = await supabase.rpc('sales_admin_list_atendimentos', { p_pin: pin });
  if (error) throw toAgendaError(error);
  return (data as AtendimentoRow[]).map(mapAtendimento);
}

export interface AtendimentoInput {
  id?: string; // ausente = novo
  bookingId?: string;
  customerName?: string;
  date: string;
  time: string;
  barber: string;
  service: string;
  price: number;
}

export async function adminSaveAtendimento(pin: string, input: AtendimentoInput): Promise<void> {
  const { error } = await supabase.rpc('sales_admin_save_atendimento', {
    p_pin: pin,
    p_id: input.id ?? null,
    p_booking_id: input.bookingId ?? null,
    p_date: input.date,
    p_time: input.time,
    p_barber: input.barber,
    p_service: input.service,
    p_price: input.price,
    p_cliente: input.customerName ?? null,
  });
  if (error) throw toAgendaError(error);
}

export async function adminDeleteAtendimento(pin: string, id: string): Promise<void> {
  const { error } = await supabase.rpc('sales_admin_delete_atendimento', { p_pin: pin, p_id: id });
  if (error) throw toAgendaError(error);
}
