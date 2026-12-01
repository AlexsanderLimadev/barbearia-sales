import React from 'react';
import { Scissors, Sparkles, Crown, Ruler, Check, Clock, Droplets, Eye, Sun, AlertCircle } from 'lucide-react';
import type { Service, UnavailableReason } from '../types';
import { formatCurrency } from '../utils/mask';

interface ServiceSelectorProps {
  services: Service[];
  selectedServices: Service[];
  onToggleService: (service: Service) => void;
  selectedTime: string;
  getUnavailableReason: (service: Service) => UnavailableReason | null;
}

const UNAVAILABLE_MESSAGE: Record<UnavailableReason, string> = {
  shift_limit: 'Não termina antes do fim do turno neste horário',
  booked: 'Conflita com outro agendamento',
  blocked: 'Horário bloqueado',
  past: 'Horário já passou',
  closed: 'Fora do expediente',
};

export const ServiceSelector: React.FC<ServiceSelectorProps> = ({
  services,
  selectedServices,
  onToggleService,
  selectedTime,
  getUnavailableReason,
}) => {
  const getIcon = (iconName: Service['iconName']) => {
    switch (iconName) {
      case 'scissors':
        return <Scissors className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'razor':
        return (
          <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 3h12l-2 4h-8z"/>
            <path d="M8 7v10a4 4 0 0 0 8 0V7"/>
            <line x1="12" y1="11" x2="12" y2="15"/>
          </svg>
        );
      case 'crown':
        return <Crown className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'sparkles':
        return <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'ruler':
        return <Ruler className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'droplets':
        return <Droplets className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'eye':
        return <Eye className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'sun':
        return <Sun className="w-5 h-5 sm:w-6 sm:h-6" />;
      default:
        return <Scissors className="w-5 h-5 sm:w-6 sm:h-6" />;
    }
  };

  return (
    <div className="w-full">
      <div className="mb-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          2. Escolha os Serviços
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Horário escolhido: <strong className="text-gold-400 font-semibold">{selectedTime}</strong>. Você pode marcar mais de um serviço. Os que não cabem até o fim do turno ficam indisponíveis.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        {services.map((service) => {
          const isSelected = selectedServices.some((s) => s.id === service.id);
          const reason = getUnavailableReason(service);
          const isDisabled = Boolean(reason);

          return (
            <div
              key={service.id}
              onClick={() => {
                if (!isDisabled) onToggleService(service);
              }}
              aria-disabled={isDisabled}
              className={`relative rounded-2xl p-4 sm:p-5 transition-all duration-200 select-none text-left flex flex-col justify-between border ${
                isDisabled
                  ? 'bg-[#101013] border-zinc-900 opacity-50 cursor-not-allowed'
                  : isSelected
                  ? 'cursor-pointer bg-gradient-to-b from-[#18181F] to-[#121215] border-gold-500 shadow-gold-sm ring-1 ring-gold-500/50'
                  : 'cursor-pointer bg-[#121215] border-[#27272A] hover:border-zinc-700 hover:bg-[#16161B]'
              }`}
            >
              {service.badge && !isDisabled && (
                <div className="absolute top-3 right-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gold-500/10 text-gold-400 border border-gold-500/30">
                    <Sparkles className="w-2.5 h-2.5" />
                    {service.badge}
                  </span>
                </div>
              )}

              <div>
                <div className="flex items-start justify-between mb-2.5 pr-14">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-gold-500 text-black shadow-sm'
                          : 'bg-zinc-900 text-gold-400 border border-zinc-800'
                      }`}
                    >
                      {getIcon(service.iconName)}
                    </div>
                    <div>
                      <h3 className="font-bold text-base sm:text-lg text-white">
                        {service.name}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-zinc-400 mt-0.5">
                        <Clock className="w-3.5 h-3.5 text-zinc-500" />
                        <span>{service.durationMinutes} min de atendimento</span>
                      </div>
                    </div>
                  </div>
                </div>

                {service.description && (
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mt-2 mb-4">
                    {service.description}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-800/80 mt-auto">
                <div>
                  <span className="text-[11px] text-zinc-400 block font-medium">Valor do serviço</span>
                  <span className="text-xl sm:text-2xl font-black text-gold-400 tracking-tight">
                    {formatCurrency(service.price)}
                  </span>
                </div>

                {isDisabled ? (
                  <span className="flex items-center gap-1 text-[11px] text-amber-400/90 text-right max-w-[55%]">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{UNAVAILABLE_MESSAGE[reason!]}</span>
                  </span>
                ) : (
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-gold-500 text-black'
                        : 'border border-zinc-700 bg-zinc-900 text-transparent'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
