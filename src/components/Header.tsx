import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { BUSINESS_INFO } from '../constants/business';
import { InstagramIcon } from './icons/InstagramIcon';

interface HeaderProps {
  onOpenAdmin: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAdmin }) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#09090B]/90 backdrop-blur-md border-b border-[#27272A]/80 transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <a 
          href="#" 
          className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-gold-500/50 rounded-xl p-1"
        >
          <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-gold-500/70 p-0.5 bg-black shadow-gold-sm transition-transform duration-300 group-hover:scale-105">
            <img 
              src="/logo.jpg" 
              alt={BUSINESS_INFO.name} 
              className="w-full h-full object-cover rounded-full"
              loading="eager"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-base sm:text-lg tracking-tight text-white group-hover:text-gold-400 transition-colors">
              {BUSINESS_INFO.name}
            </span>
            <span className="text-[10px] sm:text-xs text-zinc-400 font-medium tracking-wider uppercase">
              Barbearia & Estilo
            </span>
          </div>
        </a>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Instagram Button */}
          <a
            href={BUSINESS_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram da barbearia"
            className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-zinc-300 hover:text-white bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 hover:border-gold-500/40 rounded-xl transition-all duration-200 hover:shadow-sm"
          >
            <InstagramIcon className="w-4 h-4 text-gold-400" />
            <span className="hidden sm:inline">Instagram</span>
          </a>

          {/* Admin Area Button */}
          <button
            onClick={onOpenAdmin}
            type="button"
            className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-zinc-400 hover:text-zinc-100 bg-transparent hover:bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700 rounded-xl transition-all"
            title="Acesso restrito ao barbeiro"
          >
            <ShieldCheck className="w-4 h-4 text-zinc-400" />
            <span className="hidden sm:inline">Área do Barbeiro</span>
          </button>
        </div>

      </div>
    </header>
  );
};
