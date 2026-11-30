export interface Shift {
  start: string; // HH:mm
  end: string; // HH:mm (exclusivo)
}

/** Segunda a sábado: manhã 10:00–13:00, intervalo 13:00–14:00, tarde/noite 14:00–20:00 */
export const WEEKDAY_SHIFTS: Shift[] = [
  { start: '10:00', end: '13:00' },
  { start: '14:00', end: '20:00' },
];

/** Domingo: turno único 10:00–14:00 */
export const SUNDAY_SHIFTS: Shift[] = [{ start: '10:00', end: '14:00' }];

/** Granularidade da grade de horários de início */
export const SLOT_STEP_MINUTES = 30;

/** Turnos válidos para um dia da semana (0 = domingo, 6 = sábado) */
export function getShiftsForDayOfWeek(dayOfWeek: number): Shift[] {
  return dayOfWeek === 0 ? SUNDAY_SHIFTS : WEEKDAY_SHIFTS;
}

/** Horários de início usados pelo painel do barbeiro (10:00 às 19:30) */
export const ADMIN_START_TIMES: string[] = Array.from({ length: 20 }, (_, i) => {
  const minutes = 10 * 60 + i * SLOT_STEP_MINUTES;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
});
