import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Sparkles } from 'lucide-react';
import { BUSINESS_INFO } from '../constants/business';
import { getOperatingStatus } from '../utils/date-time';

interface HeroProps {
  onScrollToBooking: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onScrollToBooking }) => {
  const [status, setStatus] = useState(getOperatingStatus());

  useEffect(() => {
    const interval = setInterval(() => {
      setStatus(getOperatingStatus());
    }, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative overflow-hidden pt-8 pb-10 sm:pt-14 sm:pb-16 border-b border-zinc-900">
      {/* Background ambient lighting in warm gold tone */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-gold-500/10 rounded-full blur-[110px] pointer-events-none -z-10" 
        aria-hidden="true" 
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        
        {/* Dynamic Status Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs sm:text-sm font-medium mb-6 shadow-sm backdrop-blur-md transition-all duration-300">
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold ${status.colorClass}`}>
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${status.isOpen ? 'bg-emerald-400' : status.isLunch ? 'bg-amber-400' : 'bg-zinc-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${status.isOpen ? 'bg-emerald-500' : status.isLunch ? 'bg-amber-500' : 'bg-zinc-500'}`}></span>
            </span>
            {status.statusLabel}
          </span>
          <span className="text-zinc-400 text-xs">
            {status.statusDetail}
          </span>
        </div>

        {/* Hero Title */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-4 leading-[1.15]">
          Estilo & Precisão em <br className="hidden sm:inline" />
          <span className="text-gold-gradient">Cada Detalhe</span>
        </h1>

        {/* Subtitle */}
        <p className="text-sm sm:text-lg text-zinc-400 max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
          {BUSINESS_INFO.subtitle} Atendimento com hora marcada, pontualidade e técnicas de alto padrão.
        </p>

        {/* Quick Highlights Info */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm text-zinc-300 mb-8">
          <div className="flex items-center gap-2 bg-[#121215] border border-zinc-800/80 px-3.5 py-2 rounded-xl">
            <Clock className="w-4 h-4 text-gold-400" />
            <span>Seg a Seg: 08h-12h e 14h-23h</span>
          </div>
          <div className="flex items-center gap-2 bg-[#121215] border border-zinc-800/80 px-3.5 py-2 rounded-xl">
            <MapPin className="w-4 h-4 text-gold-400" />
            <span>Rua Doutor Coutinho, 465</span>
          </div>
        </div>

        {/* CTA Button */}
        <div>
          <button
            onClick={onScrollToBooking}
            type="button"
            className="group relative inline-flex items-center justify-center gap-2.5 px-7 py-3.5 sm:px-9 sm:py-4 rounded-xl font-bold text-sm sm:text-base text-black bg-gradient-to-r from-gold-400 via-gold-500 to-gold-400 hover:from-gold-300 hover:to-gold-500 shadow-gold-glow hover:shadow-gold-glow/80 transition-all duration-300 active:scale-[0.98]"
          >
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
            <span>Agendar Meu Horário</span>
            <Sparkles className="w-4 h-4 text-black/70 group-hover:rotate-12 transition-transform" />
          </button>
        </div>

      </div>
    </section>
  );
};
