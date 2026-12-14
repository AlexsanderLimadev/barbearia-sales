import React from 'react';
import { MapPin, Clock, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '../constants/business';
import { WEEKDAY_SHIFTS, SUNDAY_SHIFTS } from '../constants/schedule';
import { InstagramIcon } from './icons/InstagramIcon';

interface FooterProps {
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
  const [morning, afternoon] = WEEKDAY_SHIFTS;
  const [sunday] = SUNDAY_SHIFTS;

  return (
    <footer className="w-full bg-[#09090B] border-t border-zinc-900 pt-12 pb-24 lg:pb-12 text-zinc-400">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12 pb-10 border-b border-zinc-900">

          {/* Brand Col */}
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-gold-500/80 p-0.5 bg-black shadow-gold-sm">
                <img
                  src="/logo.jpg"
                  alt={BUSINESS_INFO.name}
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div>
                <h4 className="font-extrabold text-lg text-white tracking-tight">
                  {BUSINESS_INFO.name}
                </h4>
                <p className="text-xs text-gold-400/90 font-medium">
                  {BUSINESS_INFO.tagline}
                </p>
              </div>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              Cortes clássicos, modernos e degradês com precisão cirúrgica. Ambiente climatizado, atendimento exclusivo e café de cortesia.
            </p>
          </div>

          {/* Schedule Col */}
          <div>
            <h5 className="font-bold text-sm uppercase tracking-wider text-white mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-gold-400" />
              Horário de Atendimento
            </h5>
            <div className="space-y-2 text-xs text-zinc-400">
              <div className="bg-[#121215] p-3 rounded-xl border border-zinc-800/80 space-y-1">
                <p className="font-semibold text-zinc-300 pb-1">Segunda a Sábado</p>
                <p className="flex justify-between">
                  <span>Turno Manhã:</span>
                  <span className="font-bold text-white">{morning.start} às {morning.end}</span>
                </p>
                <p className="flex justify-between text-amber-400/80">
                  <span>Intervalo de Almoço:</span>
                  <span className="font-medium">{morning.end} às {afternoon.start}</span>
                </p>
                <p className="flex justify-between">
                  <span>Turno Tarde/Noite:</span>
                  <span className="font-bold text-white">{afternoon.start} às {afternoon.end}</span>
                </p>
              </div>
              <div className="bg-[#121215] p-3 rounded-xl border border-zinc-800/80 flex justify-between">
                <span className="font-semibold text-zinc-300">Domingo</span>
                <span className="font-bold text-white">{sunday.start} às {sunday.end}</span>
              </div>
            </div>
          </div>

          {/* Location & Social Col */}
          <div>
            <h5 className="font-bold text-sm uppercase tracking-wider text-white mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gold-400" />
              Localização & Contato
            </h5>
            <div className="space-y-3 text-xs text-zinc-400">
              <a
                href={BUSINESS_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 text-zinc-300 hover:text-gold-400 transition-colors group"
              >
                <MapPin className="w-4 h-4 text-zinc-500 group-hover:text-gold-400 flex-shrink-0 mt-0.5" />
                <span>
                  {BUSINESS_INFO.address}
                  <span className="block text-[11px] text-gold-400/80">Ver rota no Google Maps →</span>
                </span>
              </a>

              <a
                href={`https://wa.me/${BUSINESS_INFO.whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-zinc-300 hover:text-emerald-400 transition-colors"
              >
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>WhatsApp: {BUSINESS_INFO.whatsappRaw}</span>
              </a>

              <a
                href={BUSINESS_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-zinc-300 hover:text-pink-400 transition-colors"
              >
                <InstagramIcon className="w-4 h-4 text-pink-400" />
                <span>Instagram: {BUSINESS_INFO.instagramHandle}</span>
              </a>
            </div>
          </div>

        </div>

        {/* Bottom copyright row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-400 gap-3">
          <p>
            © {new Date().getFullYear()} {BUSINESS_INFO.name}. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-4">
            <p className="flex items-center gap-1 text-zinc-400">
              <span>Desenvolvido com</span>
              <span className="text-gold-400 font-bold">excelência</span>
              <span>para alta performance</span>
            </p>
            {/* Acesso discreto ao painel do barbeiro */}
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[10px] text-zinc-700 hover:text-zinc-500 transition-colors"
              aria-label="Acesso restrito"
            >
              Acesso restrito
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
