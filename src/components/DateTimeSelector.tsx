import React from 'react';
import { Calendar as CalendarIcon, Sun, Moon, Coffee, AlertCircle } from 'lucide-react';
import type { DayOption, ShiftSlots, TimeSlot } from '../types';
import { formatDatePortuguese } from '../utils/date-time';

interface DateTimeSelectorProps {
  days: DayOption[];
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (dateStr: string) => void;
  selectedTime: string; // HH:mm
  onSelectTime: (timeStr: string) => void;
  shiftSlots: ShiftSlots[];
}

const getDisabledSlotLabel = (reason?: TimeSlot['disabledReason']) => {
  switch (reason) {
    case 'past':
      return 'Encerrado';
    case 'closed':
      return 'Fechado';
    case 'blocked':
      return 'Indisponível';
    case 'booked':
      return 'Ocupado';
    default:
      return 'Indisponível';
  }
};

export const DateTimeSelector: React.FC<DateTimeSelectorProps> = ({
  days,
  selectedDate,
  onSelectDate,
  selectedTime,
  onSelectTime,
  shiftSlots,
}) => {
  const renderSlotGrid = (slots: TimeSlot[]) => {
    return (
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 sm:gap-2.5">
        {slots.map((slot) => {
          const isSelected = selectedTime === slot.time;
          const isDisabled = !slot.available;

          return (
            <button
              key={slot.time}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelectTime(slot.time)}
              className={`relative py-3 px-2 rounded-xl text-center font-bold text-sm transition-all duration-200 select-none flex flex-col items-center justify-center min-h-[58px] ${
                isSelected
                  ? 'bg-gradient-to-r from-gold-400 to-gold-500 text-black shadow-gold-sm ring-2 ring-gold-400 scale-[1.02] z-10'
                  : isDisabled
                  ? 'bg-zinc-900/40 text-zinc-600 border border-zinc-900/60 cursor-not-allowed opacity-45'
                  : 'bg-[#141418] text-zinc-200 border border-zinc-800 hover:border-gold-500/50 hover:bg-[#1A1A22] active:scale-95'
              }`}
            >
              <span className={`text-sm tracking-tight ${isSelected ? 'text-black font-extrabold' : ''}`}>
                {slot.time}
              </span>

              {isDisabled && (
                <span className="text-[9px] uppercase tracking-wider font-semibold text-zinc-500 mt-0.5">
                  {getDisabledSlotLabel(slot.disabledReason)}
                </span>
              )}

              {isSelected && (
                <span className="text-[9px] uppercase tracking-wider font-extrabold text-black/90 mt-0.5">
                  Selecionado
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="w-full">
      <div className="mb-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          1. Escolha Data e Horário
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Primeiro escolha o dia e o horário. Na próxima etapa você escolhe o serviço.
        </p>
      </div>

      {/* 14 Days Horizontal Picker */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs uppercase font-bold tracking-wider text-zinc-400 flex items-center gap-1.5">
            <CalendarIcon className="w-3.5 h-3.5 text-gold-400" />
            Próximos 14 dias
          </span>
          <span className="text-xs text-gold-400/90 font-medium">
            Deslize para ver mais →
          </span>
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-3 pt-1 scrollbar-thin no-scrollbar -mx-1 px-1 snap-x">
          {days.map((day) => {
            const isSelected = selectedDate === day.dateString;

            return (
              <button
                key={day.dateString}
                type="button"
                onClick={() => onSelectDate(day.dateString)}
                className={`snap-start flex-shrink-0 w-[72px] sm:w-[84px] py-3 px-2 rounded-2xl flex flex-col items-center justify-center transition-all duration-200 border select-none ${
                  isSelected
                    ? 'bg-gradient-to-b from-[#1E1E26] to-[#141419] border-gold-500 shadow-gold-sm ring-1 ring-gold-500'
                    : 'bg-[#121215] border-[#27272A] hover:border-zinc-700 hover:bg-[#16161B]'
                }`}
              >
                <span
                  className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-1 ${
                    isSelected ? 'text-gold-400' : 'text-zinc-400'
                  }`}
                >
                  {day.isToday ? 'Hoje' : day.isTomorrow ? 'Amanhã' : day.dayOfWeekShort}
                </span>

                <span
                  className={`text-lg sm:text-2xl font-black ${
                    isSelected ? 'text-white' : 'text-zinc-200'
                  }`}
                >
                  {String(day.dayOfMonth).padStart(2, '0')}
                </span>

                <span className="text-[10px] text-zinc-400 font-medium mt-0.5">
                  {day.monthShort}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-2 text-xs sm:text-sm text-zinc-300 font-medium bg-[#121215] border border-zinc-800/80 rounded-xl px-3.5 py-2 flex items-center justify-between">
          <span className="text-zinc-400">Data selecionada:</span>
          <span className="text-gold-300 font-semibold capitalize">
            {formatDatePortuguese(selectedDate)}
          </span>
        </div>
      </div>

      {/* Shifts container */}
      <div className="space-y-6">
        {shiftSlots.map((group, idx) => {
          const isMorning = group.shift.start < '12:00';
          const previous = shiftSlots[idx - 1];

          return (
            <React.Fragment key={group.shift.start}>
              {previous && (
                <div className="bg-gradient-to-r from-amber-950/20 via-zinc-900/60 to-amber-950/20 border border-amber-500/20 rounded-2xl p-3.5 flex items-center justify-center gap-2.5 text-xs sm:text-sm text-amber-300/90 text-center">
                  <Coffee className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span>
                    <strong>Intervalo de almoço ({previous.shift.end} às {group.shift.start}):</strong> nenhum atendimento é agendado neste intervalo.
                  </span>
                </div>
              )}

              <div className="bg-[#121215] border border-zinc-800/90 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-zinc-800/80">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        isMorning
                          ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400'
                          : 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-400'
                      }`}
                    >
                      {isMorning ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm sm:text-base text-white">
                        {isMorning ? 'Turno da Manhã' : 'Turno da Tarde & Noite'}
                      </h3>
                      <span className="text-xs text-zinc-400">
                        {group.shift.start} às {group.shift.end}
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] text-zinc-400 bg-zinc-900 px-2.5 py-1 rounded-full border border-zinc-800">
                    {group.slots.filter((s) => s.available).length} horários livres
                  </span>
                </div>

                {renderSlotGrid(group.slots)}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-zinc-400 px-1">
        <AlertCircle className="w-4 h-4 text-zinc-400 flex-shrink-0" />
        <span>
          Os horários acima consideram o serviço mais curto. Na próxima etapa, cada serviço é checado para confirmar que termina antes do fim do turno.
        </span>
      </div>
    </div>
  );
};
