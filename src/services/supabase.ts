/**
 * Supabase Integration Service
 * 
 * Para ativar o Supabase na Barbearia Sales Hair Style:
 * 1. Crie um projeto em https://supabase.com
 * 2. Crie uma tabela `bookings` e uma tabela `blocked_slots` com o schema abaixo:
 * 
 * CREATE TABLE bookings (
 *   id TEXT PRIMARY KEY,
 *   customer_name TEXT NOT NULL,
 *   customer_phone TEXT NOT NULL,
 *   service_id TEXT NOT NULL,
 *   service_name TEXT NOT NULL,
 *   service_price NUMERIC NOT NULL,
 *   service_duration INT NOT NULL,
 *   date DATE NOT NULL,
 *   time TEXT NOT NULL,
 *   status TEXT DEFAULT 'confirmed',
 *   created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
 * );
 * 
 * CREATE TABLE blocked_slots (
 *   id TEXT PRIMARY KEY,
 *   date DATE NOT NULL,
 *   time TEXT NOT NULL,
 *   reason TEXT,
 *   created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
 * );
 * 
 * 3. Preencha as variáveis de ambiente VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env
 */

export interface SupabaseConfig {
  url?: string;
  anonKey?: string;
  isConfigured: boolean;
}

export const getSupabaseConfig = (): SupabaseConfig => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  return {
    url,
    anonKey,
    isConfigured: Boolean(url && anonKey),
  };
};
