import React from 'react';
import { Scissors, Calendar, Clock, ArrowRight } from 'lucide-react';
import type { Service } from '../types';
import { formatCurrency } from '../utils/mask';
import { formatShortDateWithWeek } from '../utils/date-time';

interface BookingSummaryProps {
  currentStep: number;
  service: Service | null;
  dateStr: string;
  timeStr: string;
  onNextStep: () => void;
  onPrevStep: () => void;
  isSubmitting?: boolean;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({
  currentStep,
  service,
  dateStr,
  timeStr,
  onNextStep,
  onPrevStep,
  isSubmitting = false,
}) => {
  const getButtonText = () => {
    if (currentStep === 1) return 'Avançar para Serviço';
    if (currentStep === 2) return 'Avançar para Identificação';
    return isSubmitting ? 'Confirmando Horário...' : 'Confirmar Agendamento';
  };

  const isButtonDisabled = () => {
    if (currentStep === 1) return !dateStr || !timeStr;
    if (currentStep === 2) return !service;
    return isSubmitting;
  };

  const disabled = isButtonDisabled();

  return (
    <>
      {/* Desktop Sticky Summary Card */}
      <div className="hidden lg:block sticky top-8 bg-[#121215] border border-zinc-800 rounded-3xl p-6 shadow-xl">
        <h3 className="text-base font-bold text-white uppercase tracking-wider text-zinc-400 mb-4 pb-3 border-b border-zinc-800">
          Resumo do Agendamento
        </h3>

        {/* Selected Date & Time */}
        <div className="mb-4">
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold block mb-1">
            Data e Horário
          </span>
          {dateStr && timeStr ? (
            <div className="flex items-center justify-between bg-zinc-900/80 p-3 rounded-xl border border-zinc-800/80">
              <div className="flex items-center gap-2 text-sm text-zinc-200 font-medium">
                <Calendar className="w-4 h-4 text-gold-400" />
                <span>{formatShortDateWithWeek(dateStr)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm font-bold text-gold-400">
                <Clock className="w-4 h-4" />
                <span>{timeStr}</span>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-zinc-900/40 rounded-xl border border-dashed border-zinc-800 text-xs text-zinc-500 italic">
              Escolha a data e o horário
            </div>
          )}
        </div>

        {/* Selected Service */}
        <div className="mb-5">
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold block mb-1">
            Serviço
          </span>
          {service ? (
            <div className="flex items-center justify-between bg-zinc-900/80 p-3 rounded-xl border border-zinc-800/80">
              <div className="flex items-center gap-2.5">
                <Scissors className="w-4 h-4 text-gold-400" />
                <span className="font-bold text-white text-sm">{service.name}</span>
              </div>
              <span className="text-xs text-zinc-400 font-medium">
                {service.durationMinutes} min
              </span>
            </div>
          ) : (
            <div className="p-3 bg-zinc-900/40 rounded-xl border border-dashed border-zinc-800 text-xs text-zinc-500 italic">
              {dateStr && timeStr ? 'Escolha o serviço' : 'Nenhum serviço selecionado ainda'}
            </div>
          )}
        </div>

        {/* Total Price Card */}
        <div className="bg-gradient-to-br from-zinc-900 to-[#18181D] p-4 rounded-2xl border border-gold-500/20 mb-6">
          <div className="flex items-baseline justify-between">
            <span className="text-xs uppercase font-bold tracking-wider text-zinc-400">
              Valor Total
            </span>
            <span className="text-2xl font-black text-gold-400">
              {service ? formatCurrency(service.price) : 'R$ 0'}
            </span>
          </div>
          <span className="text-[11px] text-zinc-400 block mt-1">
            Pagamento realizado presencialmente na barbearia
          </span>
        </div>

        {/* Action Button */}
        <button
          type="button"
          disabled={disabled}
          onClick={onNextStep}
          className={`w-full py-4 px-5 rounded-2xl font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-300 shadow-md ${
            disabled
              ? 'bg-zinc-800/80 text-zinc-500 cursor-not-allowed border border-zinc-800'
              : 'bg-gradient-to-r from-gold-400 via-gold-500 to-gold-400 hover:from-gold-300 hover:to-gold-500 text-black shadow-gold-glow hover:shadow-gold-glow/80 active:scale-[0.99]'
          }`}
        >
          <span>{getButtonText()}</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>

        {currentStep > 1 && (
          <button
            type="button"
            onClick={onPrevStep}
            className="w-full mt-2.5 py-2.5 text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            ← Voltar para etapa anterior
          </button>
        )}
      </div>

      {/* Mobile Fixed Bottom Sticky Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#121215]/95 backdrop-blur-lg border-t border-zinc-800/90 px-4 py-3 pb-safe shadow-[0_-8px_25px_rgba(0,0,0,0.6)]">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">

          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[11px] text-zinc-400 font-medium">Total:</span>
              <span className="text-lg font-black text-gold-400 truncate">
                {service ? formatCurrency(service.price) : 'R$ 0'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-300 truncate font-medium">
              {timeStr ? `${timeStr} • ` : ''}
              {service ? service.name : 'Escolha o serviço'}
            </p>
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={onNextStep}
            className={`py-3.5 px-5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all select-none active:scale-95 ${
              disabled
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-80'
                : 'bg-gradient-to-r from-gold-400 to-gold-500 text-black shadow-gold-sm font-extrabold'
            }`}
          >
            <span>
              {currentStep === 1
                ? 'Avançar'
                : currentStep === 2
                ? 'Continuar'
                : 'Confirmar'}
            </span>
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>

        </div>
      </div>
    </>
  );
};
