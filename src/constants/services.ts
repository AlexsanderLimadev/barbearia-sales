import type { Service } from '../types';

export const BARBERSHOP_SERVICES: Service[] = [
  {
    id: 'cabelo',
    name: 'Cabelo',
    durationMinutes: 30,
    price: 35,
    description: 'Corte moderno personalizado, fade/degradê afiado e finalização alinhada.',
    iconName: 'scissors',
  },
  {
    id: 'barba',
    name: 'Barba',
    durationMinutes: 30,
    price: 20,
    description: 'Desenho preciso com navalha, toalha quente e hidratação especial para os fios.',
    iconName: 'razor',
  },
  {
    id: 'cabelo-barba',
    name: 'Cabelo + Barba',
    durationMinutes: 60,
    price: 50,
    description: 'Combo completo de visual renovado: corte impecável somado ao alinhamento da barba.',
    iconName: 'crown',
    badge: 'Mais Escolhido',
  },
  {
    id: 'pezinho',
    name: 'Pézinho',
    durationMinutes: 15,
    price: 20,
    description: 'Contorno cirúrgico na lâmina, nuca limpa e desenho alinhado sem cortar o topo.',
    iconName: 'ruler',
  },
  {
    id: 'platinado',
    name: 'Platinado',
    durationMinutes: 120,
    price: 80,
    description: 'Descoloração global de alto padrão, matização perolada/branca e tratamento capilar.',
    iconName: 'sparkles',
    badge: 'Especial',
  },
];
