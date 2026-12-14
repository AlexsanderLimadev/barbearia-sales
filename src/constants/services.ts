import type { Service } from '../types';

export const BARBERSHOP_SERVICES: Service[] = [
  { id: 'cabelo', name: 'Cabelo', price: 35, durationMinutes: 30, iconName: 'scissors' },
  { id: 'barba', name: 'Barba', price: 30, durationMinutes: 30, iconName: 'razor' },
  { id: 'cabelo-barba', name: 'Barba mais cabelo', price: 60, durationMinutes: 50, iconName: 'crown', badge: 'Mais Escolhido' },
  { id: 'pezinho', name: 'Pézinho', price: 10, durationMinutes: 20, iconName: 'ruler' },
  { id: 'limpeza-pele', name: 'Limpeza de pele', price: 20, durationMinutes: 20, iconName: 'droplets' },
  { id: 'platinado-sem-corte', name: 'Platinado (sem o corte de cabelo)', price: 100, durationMinutes: 120, iconName: 'sparkles' },
  { id: 'platinado-com-corte', name: 'Platinado (com o corte de cabelo)', price: 130, durationMinutes: 120, iconName: 'sparkles' },
  { id: 'luzes-sem-corte', name: 'Luzes (sem o corte)', price: 110, durationMinutes: 120, iconName: 'sun' },
  { id: 'luzes-com-corte', name: 'Luzes (com o corte)', price: 130, durationMinutes: 120, iconName: 'sun' },
  { id: 'cera-orelha-nariz', name: 'Depilação cera (orelha e nariz)', price: 30, durationMinutes: 15, iconName: 'eye' },
  { id: 'cera-avulsa', name: 'Depilação cera (separado - cada)', price: 20, durationMinutes: 15, iconName: 'eye' },
  { id: 'sobrancelha', name: 'Sobrancelha', price: 10, durationMinutes: 15, iconName: 'eye' },
  { id: 'progressiva-sem-corte', name: 'Progressiva (sem o corte)', price: 120, durationMinutes: 90, iconName: 'sparkles' },
  { id: 'progressiva-com-corte', name: 'Progressiva (com o corte)', price: 150, durationMinutes: 90, iconName: 'sparkles' },
  { id: 'camuflagem-cabelo-barba-branca', name: 'Camuflagem cabelo ou barba branco', price: 30, durationMinutes: 20, iconName: 'sparkles' },
  { id: 'camuflagem-cabelo-e-barba', name: 'Camuflagem (cabelo e barba)', price: 50, durationMinutes: 20, iconName: 'sparkles' },
  { id: 'relaxamento', name: 'Relaxamento', price: 30, durationMinutes: 20, iconName: 'droplets' },
];
