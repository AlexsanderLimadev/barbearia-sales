import React from 'react';
import { Star } from 'lucide-react';
import { BUSINESS_INFO } from '../constants/business';

/** Seção de avaliação no Google — pensada para o cliente que acabou de cortar */
export const ReviewSection: React.FC = () => {
  return (
    <section className="w-full border-t border-zinc-900 bg-[#09090B] py-10 sm:py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400 mb-4">
          <Star className="w-6 h-6" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-2">
          Acabou de cortar com a gente?
        </h2>
        <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
          Deixe sua avaliação no Google. Leva menos de um minuto e ajuda outros clientes a nos encontrarem.
        </p>
        <a
          href={BUSINESS_INFO.googleReviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-black bg-gradient-to-r from-gold-400 via-gold-500 to-gold-400 hover:from-gold-300 hover:to-gold-500 shadow-gold-glow transition-all duration-300 active:scale-[0.98]"
        >
          <Star className="w-4 h-4 text-black" />
          <span>Avaliar no Google</span>
        </a>
      </div>
    </section>
  );
};
