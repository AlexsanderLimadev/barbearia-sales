import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  CheckCircle2, 
  Calendar as CalendarIcon, 
  MapPin, 
  Send, 
  PlusCircle
} from 'lucide-react';
import type { Booking } from '../types';
import { BUSINESS_INFO } from '../constants/business';
import { formatDatePortuguese } from '../utils/date-time';
import { formatCurrency } from '../utils/mask';
import { InstagramIcon } from './icons/InstagramIcon';

interface SuccessModalProps {
  booking: Booking;
  onReset: () => void;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({ booking, onReset }) => {
  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#D4AF37', '#E5C05B', '#FFFFFF', '#BA8E23'],
      });
    } catch {
      // Ignore if confetti fails
    }
  }, []);

  const generateWhatsAppUrl = () => {
    const text = `💈 *NOVO AGENDAMENTO - ${BUSINESS_INFO.name.toUpperCase()}*\n\n` +
      `👤 *Cliente:* ${booking.customerName}\n` +
      `📱 *WhatsApp:* ${booking.customerPhone}\n` +
      `✂️ *Serviço:* ${booking.serviceName} (${booking.serviceDuration} min)\n` +
      `📅 *Data:* ${formatDatePortuguese(booking.date)}\n` +
      `⏰ *Horário:* ${booking.time}\n` +
      `💰 *Valor:* ${formatCurrency(booking.servicePrice)}\n` +
      `📍 *Local:* ${BUSINESS_INFO.address}\n\n` +
      `Olá! Acabei de realizar meu agendamento pelo site. Aguardo confirmação!`;

    return `https://wa.me/${BUSINESS_INFO.whatsappClean}?text=${encodeURIComponent(text)}`;
  };

  const generateGoogleCalendarUrl = () => {
    const [year, month, day] = booking.date.split('-').map(Number);
    const [hours, minutes] = booking.time.split(':').map(Number);
    
    const startDate = new Date(year, month - 1, day, hours, minutes);
    const endDate = new Date(startDate.getTime() + (booking.serviceDuration || 30) * 60000);

    const formatCalDate = (d: Date) => {
      return d.toISOString().replace(/-|:|\.\d\d\d/g, '');
    };

    const title = encodeURIComponent(`Corte na Barbearia ${BUSINESS_INFO.name}: ${booking.serviceName}`);
    const details = encodeURIComponent(
      `Agendamento para ${booking.customerName}\nServiço: ${booking.serviceName}\nValor: ${formatCurrency(booking.servicePrice)}\nEndereço: ${BUSINESS_INFO.address}\nWhatsApp: ${BUSINESS_INFO.whatsappRaw}`
    );
    const location = encodeURIComponent(BUSINESS_INFO.address);
    const dates = `${formatCalDate(startDate)}/${formatCalDate(endDate)}`;

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg my-8 bg-[#121215] border border-gold-500/50 rounded-3xl p-6 sm:p-8 text-center shadow-gold-glow animate-in fade-in zoom-in-95 duration-200">
        
        {/* Success Icon */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-gradient-to-tr from-gold-500 to-gold-400 p-0.5 shadow-gold-glow flex items-center justify-center mb-5">
          <div className="w-full h-full bg-[#09090B] rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9 sm:w-11 sm:h-11 text-gold-400" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
          Agendamento Confirmado!
        </h2>
        <p className="text-sm text-zinc-400 mb-6">
          Seu horário foi reservado com sucesso no sistema da barbearia.
        </p>

        {/* Premium Receipt Card */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 mb-6 text-left space-y-3 relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 opacity-5 pointer-events-none">
            <img src="/logo.jpg" alt="" className="w-full h-full object-contain" />
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <span className="text-xs uppercase font-bold text-zinc-400">Cliente</span>
            <span className="text-sm font-bold text-white">{booking.customerName}</span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <span className="text-xs uppercase font-bold text-zinc-400">Serviço</span>
            <div className="text-right">
              <span className="text-sm font-bold text-white block">{booking.serviceName}</span>
              <span className="text-xs text-zinc-400">{booking.serviceDuration} minutos de atendimento</span>
            </div>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <span className="text-xs uppercase font-bold text-zinc-400">Data e Horário</span>
            <div className="text-right">
              <span className="text-sm font-bold text-gold-300 block capitalize">
                {formatDatePortuguese(booking.date)}
              </span>
              <span className="text-xs text-zinc-400">às {booking.time}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <span className="text-xs uppercase font-bold text-zinc-400">Valor Estimado</span>
            <span className="text-lg font-black text-gold-400">
              {formatCurrency(booking.servicePrice)}
            </span>
          </div>

          <div className="pt-1 flex items-start gap-2 text-xs text-zinc-400">
            <MapPin className="w-4 h-4 text-gold-400 flex-shrink-0 mt-0.5" />
            <span>{BUSINESS_INFO.address}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          
          {/* Send via WhatsApp */}
          <a
            href={generateWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-black bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 flex items-center justify-center gap-2 transition-all shadow-md active:scale-98"
          >
            <Send className="w-4 h-4" />
            <span>Enviar Comprovante no WhatsApp</span>
          </a>

          {/* Add to Google Calendar */}
          <a
            href={generateGoogleCalendarUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 flex items-center justify-center gap-2 transition-all"
          >
            <CalendarIcon className="w-4 h-4 text-gold-400" />
            <span>Salvar no Google Agenda</span>
          </a>

          {/* Follow on Instagram */}
          <a
            href={BUSINESS_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-pink-500/40 flex items-center justify-center gap-2 transition-all"
          >
            <InstagramIcon className="w-4 h-4 text-pink-400" />
            <span>Seguir no Instagram ({BUSINESS_INFO.instagramHandle})</span>
          </a>

          {/* Reset / New Booking */}
          <button
            type="button"
            onClick={onReset}
            className="w-full mt-2 py-3 text-xs sm:text-sm font-semibold text-zinc-400 hover:text-white transition-colors flex items-center justify-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Fazer outro agendamento</span>
          </button>

        </div>

      </div>
    </div>
  );
};
