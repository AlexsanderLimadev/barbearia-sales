import React from 'react';
import { User, Phone, Shield } from 'lucide-react';
import { formatPhoneNumber } from '../utils/mask';

interface CustomerFormProps {
  name: string;
  setName: (name: string) => void;
  phone: string;
  setPhone: (phone: string) => void;
  notes: string;
  setNotes: (notes: string) => void;
  errors: { name?: string; phone?: string };
}

export const CustomerForm: React.FC<CustomerFormProps> = ({
  name,
  setName,
  phone,
  setPhone,
  notes,
  setNotes,
  errors,
}) => {
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhone(formatted);
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          3. Seus Dados de Contato
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Não é necessário criar conta ou senha. Apenas informe seu nome e WhatsApp para confirmar o horário.
        </p>
      </div>

      <div className="bg-[#121215] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
        
        {/* Name Input */}
        <div>
          <label 
            htmlFor="customerName"
            className="block text-xs uppercase tracking-wider font-bold text-zinc-300 mb-2"
          >
            Nome Completo <span className="text-gold-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
              <User className="w-4 h-4" />
            </div>
            <input
              id="customerName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: João da Silva"
              autoComplete="name"
              className={`w-full pl-10 pr-4 py-3.5 bg-zinc-900/90 text-white placeholder-zinc-500 rounded-xl border text-sm transition-all focus:outline-none ${
                errors.name
                  ? 'border-red-500/80 focus:border-red-500 ring-1 ring-red-500/20'
                  : 'border-zinc-800 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/40'
              }`}
            />
          </div>
          {errors.name && (
            <p className="text-xs text-red-400 mt-1.5 flex items-center gap-1 font-medium">
              {errors.name}
            </p>
          )}
        </div>

        {/* WhatsApp Input */}
        <div>
          <label 
            htmlFor="customerPhone"
            className="block text-xs uppercase tracking-wider font-bold text-zinc-300 mb-2"
          >
            WhatsApp com DDD <span className="text-gold-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
              <Phone className="w-4 h-4" />
            </div>
            <input
              id="customerPhone"
              type="tel"
              value={phone}
              onChange={handlePhoneChange}
              placeholder="(15) 99860-6345"
              autoComplete="tel"
              maxLength={15}
              className={`w-full pl-10 pr-4 py-3.5 bg-zinc-900/90 text-white placeholder-zinc-500 rounded-xl border text-sm transition-all focus:outline-none ${
                errors.phone
                  ? 'border-red-500/80 focus:border-red-500 ring-1 ring-red-500/20'
                  : 'border-zinc-800 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/40'
              }`}
            />
          </div>
          {errors.phone ? (
            <p className="text-xs text-red-400 mt-1.5 font-medium">
              {errors.phone}
            </p>
          ) : (
            <p className="text-xs text-zinc-400 mt-1.5">
              Usaremos este número para enviar a confirmação e lembrete do horário.
            </p>
          )}
        </div>

        {/* Optional Notes */}
        <div>
          <label 
            htmlFor="customerNotes"
            className="block text-xs uppercase tracking-wider font-bold text-zinc-400 mb-2"
          >
            Observação Adicional (Opcional)
          </label>
          <textarea
            id="customerNotes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex: Prefiro acabamento mais alto na tesoura..."
            className="w-full px-4 py-3 bg-zinc-900/90 text-white placeholder-zinc-500 rounded-xl border border-zinc-800 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/40 text-sm resize-none transition-all focus:outline-none"
          />
        </div>

        {/* Guarantee Banner */}
        <div className="pt-2 border-t border-zinc-800/80 flex items-center gap-2.5 text-xs text-zinc-400">
          <Shield className="w-4 h-4 text-gold-400 flex-shrink-0" />
          <span>Seus dados são protegidos e utilizados apenas para a gestão do seu agendamento.</span>
        </div>

      </div>
    </div>
  );
};
