import { useState, useEffect, useMemo, useRef } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { StepIndicator } from './components/StepIndicator';
import { ServiceSelector } from './components/ServiceSelector';
import { DateTimeSelector } from './components/DateTimeSelector';
import { CustomerForm } from './components/CustomerForm';
import { BookingSummary } from './components/BookingSummary';
import { SuccessModal } from './components/SuccessModal';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';

import { BARBERSHOP_SERVICES } from './constants/services';
import type { Service, Booking } from './types';
import { getNextDays, generateAvailableTimeSlots } from './utils/date-time';
import { loadBookings, saveBooking, loadBlockedSlots } from './utils/storage';
import { cleanPhoneNumber } from './utils/mask';

export function App() {
  // Step state: 1 (Services), 2 (Date & Time), 3 (Customer Details)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Selections
  const [selectedService, setSelectedService] = useState<Service | null>(
    BARBERSHOP_SERVICES[2] // Default to popular "Cabelo + Barba" for convenience
  );

  const availableDays = useMemo(() => getNextDays(14), []);
  const [selectedDate, setSelectedDate] = useState<string>(
    availableDays[0]?.dateString || ''
  );
  const [selectedTime, setSelectedTime] = useState<string>('');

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

  // Compute available slots based on selected service duration and existing bookings
  const { morning: morningSlots, afternoonNight: afternoonNightSlots } = useMemo(() => {
    const existingBookings = loadBookings();
    const blockedSlots = loadBlockedSlots();
    const duration = selectedService?.durationMinutes || 30;

    return generateAvailableTimeSlots(
      selectedDate,
      duration,
      existingBookings,
      blockedSlots
    );
  }, [selectedDate, selectedService, dataVersion]);

  // If currently selected time became invalid on date/service change, clear it
  useEffect(() => {
    if (selectedTime) {
      const allSlots = [...morningSlots, ...afternoonNightSlots];
      const current = allSlots.find((s) => s.time === selectedTime);
      if (!current || !current.available) {
        setSelectedTime('');
      }
    }
  }, [selectedDate, selectedService, morningSlots, afternoonNightSlots, selectedTime]);

  const scrollToBooking = () => {
    bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectService = (service: Service) => {
    setSelectedService(service);
    // Smooth transition to next step after brief tactile feedback
    setTimeout(() => {
      setCurrentStep(2);
      scrollToBooking();
    }, 200);
  };

  const handleSelectDate = (dateStr: string) => {
    setSelectedDate(dateStr);
    setSelectedTime(''); // Reset time selection on date switch
  };

  const handleSelectTime = (timeStr: string) => {
    setSelectedTime(timeStr);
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
      if (!selectedService) return;
      setCurrentStep(2);
      scrollToBooking();
    } else if (currentStep === 2) {
      if (!selectedService || !selectedDate || !selectedTime) return;
      setCurrentStep(3);
      scrollToBooking();
    } else if (currentStep === 3) {
      if (!validateForm()) return;
      if (!selectedService) return;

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
    setCustomerName('');
    setCustomerPhone('');
    setCustomerNotes('');
    setFormErrors({});
    scrollToBooking();
  };

  const canNavigateToStep = (targetStep: number): boolean => {
    if (targetStep === 1) return true;
    if (targetStep === 2) return Boolean(selectedService);
    if (targetStep === 3) return Boolean(selectedService && selectedDate && selectedTime);
    return false;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-zinc-100 selection:bg-gold-500/30 selection:text-gold-200">
      
      {/* 1. Header */}
      <Header onOpenAdmin={() => setIsAdminOpen(true)} />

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
              
              {/* Etapa 1 — Seleção de Serviços */}
              {currentStep === 1 && (
                <ServiceSelector
                  services={BARBERSHOP_SERVICES}
                  selectedService={selectedService}
                  onSelectService={handleSelectService}
                />
              )}

              {/* Etapa 2 — Seleção de Data e Horário (Segunda a Segunda) */}
              {currentStep === 2 && selectedService && (
                <DateTimeSelector
                  days={availableDays}
                  selectedDate={selectedDate}
                  onSelectDate={handleSelectDate}
                  selectedTime={selectedTime}
                  onSelectTime={handleSelectTime}
                  morningSlots={morningSlots}
                  afternoonNightSlots={afternoonNightSlots}
                  selectedService={selectedService}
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

      {/* 4. Footer */}
      <Footer />

      {/* 5. Success Modal after Booking */}
      {confirmedBooking && (
        <SuccessModal
          booking={confirmedBooking}
          onReset={handleResetAfterBooking}
        />
      )}

      {/* 6. Admin Panel Modal */}
      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onDataChanged={() => setDataVersion((v) => v + 1)}
      />

    </div>
  );
}
export default App;
