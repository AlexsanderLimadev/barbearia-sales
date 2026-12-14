import { useState, useEffect, useMemo, useRef } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { StepIndicator } from './components/StepIndicator';
import { DateTimeSelector } from './components/DateTimeSelector';
import { ServiceSelector } from './components/ServiceSelector';
import { CustomerForm } from './components/CustomerForm';
import { BookingSummary } from './components/BookingSummary';
import { SuccessModal } from './components/SuccessModal';
import { AdminPanel } from './components/AdminPanel';
import { ReviewSection } from './components/ReviewSection';
import { Footer } from './components/Footer';

import { BARBERSHOP_SERVICES } from './constants/services';
import type { Service, Booking, UnavailableReason } from './types';
import {
  getNextDays,
  generateAvailableTimeSlots,
  checkSlotAvailability,
  MIN_SERVICE_DURATION,
} from './utils/date-time';
import { cleanPhoneNumber } from './utils/mask';
import { fetchDayOccupancy, createBooking, AgendaError, type DayOccupancyItem } from './services/agenda';

const REFRESH_INTERVAL_MS = 60_000;

export function App() {
  // Etapa 1: Data e Horário · Etapa 2: Serviço · Etapa 3: Identificação
  const [currentStep, setCurrentStep] = useState<number>(1);

  const availableDays = useMemo(() => getNextDays(14), []);
  const [selectedDate, setSelectedDate] = useState<string>(availableDays[0]?.dateString || '');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);

  // Ocupação do dia vinda do banco (sem dados pessoais)
  const [occupancy, setOccupancy] = useState<DayOccupancyItem[]>([]);
  const [agendaError, setAgendaError] = useState<string>('');
  const [refreshKey, setRefreshKey] = useState<number>(0);

  // Customer Form state
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState<string>('');
  const [formErrors, setFormErrors] = useState<{ name?: string; phone?: string }>({});

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);

  const bookingSectionRef = useRef<HTMLDivElement>(null);

  // Carrega a ocupação do dia selecionado e atualiza periodicamente
  useEffect(() => {
    if (!selectedDate) return;
    let cancelled = false;

    const load = async () => {
      try {
        const data = await fetchDayOccupancy(selectedDate);
        if (!cancelled) {
          setOccupancy(data);
          setAgendaError('');
        }
      } catch (err) {
        if (!cancelled) {
          setAgendaError(err instanceof AgendaError ? err.message : 'Não foi possível carregar a agenda.');
        }
      }
    };

    load();
    const interval = setInterval(load, REFRESH_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [selectedDate, refreshKey]);

  // Converte a ocupação no formato usado pelas regras de disponibilidade
  const availability = useMemo(
    () => ({
      bookings: occupancy
        .filter((o) => o.kind === 'booking')
        .map((o) => ({ date: selectedDate, time: o.time, serviceDuration: o.duration, status: 'confirmed' as const })),
      blockedSlots: occupancy
        .filter((o) => o.kind === 'block')
        .map((o) => ({ date: selectedDate, time: o.time })),
    }),
    [occupancy, selectedDate]
  );

  const shiftSlots = useMemo(
    () => generateAvailableTimeSlots(selectedDate, availability),
    [selectedDate, availability]
  );

  // Serviço combinado: soma preço e duração de todos os escolhidos (salvo como um único agendamento)
  const combinedService = useMemo<Service | null>(() => {
    if (selectedServices.length === 0) return null;
    return {
      id: selectedServices.map((s) => s.id).join('+'),
      name: selectedServices.map((s) => s.name).join(' + '),
      price: selectedServices.reduce((sum, s) => sum + s.price, 0),
      durationMinutes: selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0),
      iconName: selectedServices[0].iconName,
    };
  }, [selectedServices]);

  // Motivo de indisponibilidade de um serviço, considerando o que já está escolhido
  const getServiceUnavailableReason = (service: Service): UnavailableReason | null => {
    if (!selectedDate || !selectedTime) return null;
    if (selectedServices.some((s) => s.id === service.id)) return null; // já escolhido: pode desmarcar
    const totalDuration = (combinedService?.durationMinutes ?? 0) + service.durationMinutes;
    return checkSlotAvailability(selectedDate, selectedTime, totalDuration, availability);
  };

  // Se o horário escolhido deixou de estar disponível, limpa a seleção
  useEffect(() => {
    if (
      selectedDate &&
      selectedTime &&
      checkSlotAvailability(selectedDate, selectedTime, MIN_SERVICE_DURATION, availability)
    ) {
      setSelectedTime('');
    }
  }, [selectedDate, selectedTime, availability]);

  // Se a combinação de serviços deixou de caber no horário, limpa a seleção
  useEffect(() => {
    if (
      combinedService &&
      selectedDate &&
      selectedTime &&
      checkSlotAvailability(selectedDate, selectedTime, combinedService.durationMinutes, availability)
    ) {
      setSelectedServices([]);
    }
  }, [selectedDate, selectedTime, combinedService, availability]);

  const scrollToBooking = () => {
    bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectDate = (dateStr: string) => {
    setSelectedDate(dateStr);
    setSelectedTime('');
  };

  const handleSelectTime = (timeStr: string) => {
    setSelectedTime(timeStr);
  };

  // Marca ou desmarca um serviço; não avança sozinho, o cliente clica em Continuar
  const handleToggleService = (service: Service) => {
    const alreadySelected = selectedServices.some((s) => s.id === service.id);
    if (alreadySelected) {
      setSelectedServices((prev) => prev.filter((s) => s.id !== service.id));
      return;
    }
    if (getServiceUnavailableReason(service)) return;
    setSelectedServices((prev) => [...prev, service]);
  };

  const validateForm = (): boolean => {
    const errors: { name?: string; phone?: string } = {};
    if (!customerName.trim() || customerName.trim().length < 3) {
      errors.name = 'Por favor, informe seu nome completo (mínimo 3 letras).';
    }
    const cleanPhone = cleanPhoneNumber(customerPhone);
    if (!cleanPhone || cleanPhone.length < 10) {
      errors.phone = 'Informe um WhatsApp válido com DDD (ex: 15 99860-6345).';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = async () => {
    if (currentStep === 1) {
      if (!selectedDate || !selectedTime) return;
      setCurrentStep(2);
      scrollToBooking();
    } else if (currentStep === 2) {
      if (!combinedService) return;
      setCurrentStep(3);
      scrollToBooking();
    } else if (currentStep === 3) {
      if (!validateForm()) return;
      if (!combinedService || !selectedDate || !selectedTime) return;
      const selectedService = combinedService;

      setIsSubmitting(true);
      try {
        await createBooking({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          serviceId: selectedService.id,
          serviceName: selectedService.name,
          servicePrice: selectedService.price,
          serviceDuration: selectedService.durationMinutes,
          date: selectedDate,
          time: selectedTime,
          notes: customerNotes.trim() || undefined,
        });

        setConfirmedBooking({
          id: 'confirmed',
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          serviceId: selectedService.id,
          serviceName: selectedService.name,
          servicePrice: selectedService.price,
          serviceDuration: selectedService.durationMinutes,
          date: selectedDate,
          time: selectedTime,
          status: 'confirmed',
          createdAt: new Date().toISOString(),
          notes: customerNotes.trim() || undefined,
        });
        setRefreshKey((k) => k + 1);
      } catch (err) {
        // Horário ocupado ou bloqueado por outro cliente: volta para escolher outro
        window.alert(err instanceof AgendaError ? err.message : 'Não foi possível confirmar o agendamento. Tente novamente.');
        setSelectedTime('');
        setSelectedServices([]);
        setCurrentStep(1);
        setRefreshKey((k) => k + 1);
        scrollToBooking();
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      scrollToBooking();
    }
  };

  const handleResetAfterBooking = () => {
    setConfirmedBooking(null);
    setCurrentStep(1);
    setSelectedTime('');
    setSelectedServices([]);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerNotes('');
    setFormErrors({});
    scrollToBooking();
  };

  const canNavigateToStep = (targetStep: number): boolean => {
    if (targetStep === 1) return true;
    if (targetStep === 2) return Boolean(selectedDate && selectedTime);
    if (targetStep === 3) {
      return Boolean(selectedDate && selectedTime && combinedService);
    }
    return false;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-zinc-100 selection:bg-gold-500/30 selection:text-gold-200">

      <Header />

      <Hero onScrollToBooking={scrollToBooking} />

      <main ref={bookingSectionRef} id="agendamento" className="flex-1 py-10 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">

          <StepIndicator
            currentStep={currentStep}
            onStepClick={(step) => {
              setCurrentStep(step);
              scrollToBooking();
            }}
            canNavigateToStep={canNavigateToStep}
          />

          {agendaError && (
            <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
              {agendaError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

            <div className="lg:col-span-8">

              {currentStep === 1 && (
                <DateTimeSelector
                  days={availableDays}
                  selectedDate={selectedDate}
                  onSelectDate={handleSelectDate}
                  selectedTime={selectedTime}
                  onSelectTime={handleSelectTime}
                  shiftSlots={shiftSlots}
                />
              )}

              {currentStep === 2 && selectedTime && (
                <ServiceSelector
                  services={BARBERSHOP_SERVICES}
                  selectedServices={selectedServices}
                  onToggleService={handleToggleService}
                  selectedTime={selectedTime}
                  getUnavailableReason={getServiceUnavailableReason}
                />
              )}

              {currentStep === 3 && (
                <CustomerForm
                  name={customerName}
                  setName={setCustomerName}
                  phone={customerPhone}
                  setPhone={setCustomerPhone}
                  notes={customerNotes}
                  setNotes={setCustomerNotes}
                  errors={formErrors}
                />
              )}

            </div>

            <div className="lg:col-span-4">
              <BookingSummary
                currentStep={currentStep}
                service={combinedService}
                dateStr={selectedDate}
                timeStr={selectedTime}
                onNextStep={handleNextStep}
                onPrevStep={handlePrevStep}
                isSubmitting={isSubmitting}
              />
            </div>

          </div>

        </div>
      </main>

      <ReviewSection />

      <Footer onOpenAdmin={() => setIsAdminOpen(true)} />

      {confirmedBooking && (
        <SuccessModal
          booking={confirmedBooking}
          onReset={handleResetAfterBooking}
        />
      )}

      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onDataChanged={() => setRefreshKey((k) => k + 1)}
      />

    </div>
  );
}
export default App;
