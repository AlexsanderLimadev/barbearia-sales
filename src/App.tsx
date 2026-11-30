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
import { loadBookings, saveBooking, loadBlockedSlots } from './utils/storage';
import { cleanPhoneNumber } from './utils/mask';

export function App() {
  // Etapa 1: Data e Horário · Etapa 2: Serviço · Etapa 3: Identificação
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Selections (data e horário primeiro; o serviço é validado contra o horário)
  const availableDays = useMemo(() => getNextDays(14), []);
  const [selectedDate, setSelectedDate] = useState<string>(
    availableDays[0]?.dateString || ''
  );
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  // Customer Form state
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState<string>('');
  const [formErrors, setFormErrors] = useState<{ name?: string; phone?: string }>({});

  // Submitting & Feedback
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // Admin Modal
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);

  // Reactive DB state triggers
  const [dataVersion, setDataVersion] = useState<number>(0);

  const bookingSectionRef = useRef<HTMLDivElement>(null);

  // Listen to bookings or blocks changes
  useEffect(() => {
    const handleStorageUpdate = () => {
      setDataVersion((v) => v + 1);
    };
    window.addEventListener('sales-bookings-updated', handleStorageUpdate);
    return () => window.removeEventListener('sales-bookings-updated', handleStorageUpdate);
  }, []);

  // Agenda atual (agendamentos + bloqueios) — recalculada quando algo muda
  const availability = useMemo(
    () => ({ bookings: loadBookings(), blockedSlots: loadBlockedSlots() }),
    [dataVersion]
  );

  // Grade de horários de início, agrupada por turno
  const shiftSlots = useMemo(
    () => generateAvailableTimeSlots(selectedDate, availability),
    [selectedDate, availability]
  );

  // Motivo pelo qual um serviço não cabe no horário escolhido (null = disponível)
  const getServiceUnavailableReason = (service: Service): UnavailableReason | null =>
    selectedDate && selectedTime
      ? checkSlotAvailability(selectedDate, selectedTime, service.durationMinutes, availability)
      : null;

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

  // Se o serviço escolhido deixou de caber no horário, limpa a seleção
  useEffect(() => {
    if (
      selectedService &&
      selectedDate &&
      selectedTime &&
      checkSlotAvailability(selectedDate, selectedTime, selectedService.durationMinutes, availability)
    ) {
      setSelectedService(null);
    }
  }, [selectedDate, selectedTime, selectedService, availability]);

  const scrollToBooking = () => {
    bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectDate = (dateStr: string) => {
    setSelectedDate(dateStr);
    setSelectedTime(''); // Reset time selection on date switch
  };

  const handleSelectTime = (timeStr: string) => {
    setSelectedTime(timeStr);
  };

  const handleSelectService = (service: Service) => {
    if (getServiceUnavailableReason(service)) return;
    setSelectedService(service);
    // Smooth transition to identification after brief tactile feedback
    setTimeout(() => {
      setCurrentStep(3);
      scrollToBooking();
    }, 200);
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

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!selectedDate || !selectedTime) return;
      setCurrentStep(2);
      scrollToBooking();
    } else if (currentStep === 2) {
      if (!selectedService || getServiceUnavailableReason(selectedService)) return;
      setCurrentStep(3);
      scrollToBooking();
    } else if (currentStep === 3) {
      if (!validateForm()) return;
      if (!selectedService || !selectedDate || !selectedTime) return;

      // Revalida com os dados mais recentes: outro cliente pode ter agendado nesse meio tempo
      const freshAvailability = { bookings: loadBookings(), blockedSlots: loadBlockedSlots() };
      if (checkSlotAvailability(selectedDate, selectedTime, selectedService.durationMinutes, freshAvailability)) {
        window.alert('Esse horário acabou de ser ocupado. Escolha outro, por favor.');
        setSelectedTime('');
        setCurrentStep(1);
        scrollToBooking();
        return;
      }

      setIsSubmitting(true);

      const newBooking: Booking = {
        id: `book-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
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
      };

      // Save to local reactive storage
      setTimeout(() => {
        saveBooking(newBooking);
        setIsSubmitting(false);
        setConfirmedBooking(newBooking);
      }, 400);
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
    setSelectedService(null);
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
      return Boolean(
        selectedDate &&
        selectedTime &&
        selectedService &&
        !getServiceUnavailableReason(selectedService)
      );
    }
    return false;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-zinc-100 selection:bg-gold-500/30 selection:text-gold-200">

      {/* 1. Header */}
      <Header />

      {/* 2. Hero Compacto com status de funcionamento em tempo real */}
      <Hero onScrollToBooking={scrollToBooking} />

      {/* 3. Main Booking Section */}
      <main ref={bookingSectionRef} id="agendamento" className="flex-1 py-10 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">

          {/* Step Navigation Progress */}
          <StepIndicator
            currentStep={currentStep}
            onStepClick={(step) => {
              setCurrentStep(step);
              scrollToBooking();
            }}
            canNavigateToStep={canNavigateToStep}
          />

          {/* Main 2-column layout: Form/Selection on Left, Summary on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

            {/* Left Content Area (Steps 1, 2, 3) */}
            <div className="lg:col-span-8">

              {/* Etapa 1 — Data e Horário */}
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

              {/* Etapa 2 — Seleção de Serviço (validado contra o horário) */}
              {currentStep === 2 && selectedTime && (
                <ServiceSelector
                  services={BARBERSHOP_SERVICES}
                  selectedService={selectedService}
                  onSelectService={handleSelectService}
                  selectedTime={selectedTime}
                  getUnavailableReason={getServiceUnavailableReason}
                />
              )}

              {/* Etapa 3 — Identificação e Confirmação */}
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

            {/* Right Summary Sidebar (Desktop & Sticky) */}
            <div className="lg:col-span-4">
              <BookingSummary
                currentStep={currentStep}
                service={selectedService}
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

      {/* 4. Avaliação no Google (pós-atendimento) */}
      <ReviewSection />

      {/* 5. Footer */}
      <Footer onOpenAdmin={() => setIsAdminOpen(true)} />

      {/* 6. Success Modal after Booking */}
      {confirmedBooking && (
        <SuccessModal
          booking={confirmedBooking}
          onReset={handleResetAfterBooking}
        />
      )}

      {/* 7. Admin Panel Modal */}
      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onDataChanged={() => setDataVersion((v) => v + 1)}
      />

    </div>
  );
}
export default App;
