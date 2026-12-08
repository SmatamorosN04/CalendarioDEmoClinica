import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface DentalService {
  id: number;
  name: string;
  description: string;
  durationMinutes: number;
}

interface TimeSlot {
  time: string;
  endTime: string;
  available: boolean;
}

interface SlotsResponse {
  closed: boolean;
  reason: string;
  slots: TimeSlot[];
}

interface Appointment {
  id: number;
  firstName: string;
  lastName: string;
  patientPhone: string;
  hasPreviousVisits: boolean;
  clinicalHistory: string;
  date: string;
  timeSlot: string;
  durationMinutes: number;
  service: DentalService | null;
  status: 'CONFIRMED' | 'CANCELLED';
}

interface ClinicSchedule {
  id: number;
  openTime: string;
  closeTime: string;
  lunchStart: string;
  lunchEnd: string;
  closedWeekdays: string;
}

interface ClosedDate {
  id: number;
  date: string;
  fullDay: boolean;
  startTime: string;
  endTime: string;
  reason: string;
}

interface CalendarDay {
  dateStr: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isPast: boolean;
  isToday: boolean;
  isClosedDay: boolean;
}

interface WeekDayColumn {
  dateStr: string;
  shortLabel: string; // LUN 21
  isToday: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-slate-950 text-slate-900 font-sans selection:bg-teal-600 selection:text-white">

      <!-- ========================================================= -->
      <!-- MODAL DE BIENVENIDA: TODO LO QUE SE PUEDE HACER EN EL APP -->
      <!-- ========================================================= -->
      @if (showWelcomeModal()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div class="animate-modal-pop bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 my-auto space-y-6">
            <div class="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full">
                  Guía Rápida del Sistema
                </span>
                <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
                  ¿Qué puede hacer en este sistema de citas?
                </h2>
                <p class="text-xs sm:text-sm text-slate-500 mt-1">
                  Esta demostración incluye tanto el portal de reservas para pacientes como el panel de administración de la clínica.
                </p>
              </div>
              <button
                (click)="closeWelcomeModal()"
                aria-label="Cerrar"
                class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-lg flex items-center justify-center shrink-0 cursor-pointer">
                ×
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Columna Paciente -->
              <div class="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div class="flex items-center gap-2.5">
                  <div class="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                    1
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900 text-sm">Vista del Paciente</h3>
                    <p class="text-[11px] text-slate-500">Agendamiento en línea en 3 pasos</p>
                  </div>
                </div>

                <ul class="space-y-2 text-xs text-slate-700">
                  <li class="flex items-start gap-2">
                    <span class="text-teal-600 font-bold mt-0.5">✓</span>
                    <span><strong>Elegir tratamiento:</strong> Selecciona el procedimiento y la duración se ajusta sola en agenda.</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <span class="text-teal-600 font-bold mt-0.5">✓</span>
                    <span><strong>Registro y antecedentes:</strong> Ingresa datos de contacto e indica si ya tiene historial en la clínica.</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <span class="text-teal-600 font-bold mt-0.5">✓</span>
                    <span><strong>Disponibilidad real:</strong> Solo muestra horarios libres y bloquea horas ya ocupadas o días cerrados.</span>
                  </li>
                </ul>
              </div>

              <!-- Columna Dentista / Admin -->
              <div class="rounded-xl border border-sky-200 bg-sky-50/50 p-4 space-y-3">
                <div class="flex items-center gap-2.5">
                  <div class="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm shrink-0">
                    2
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900 text-sm">Panel Dentista / Administrador</h3>
                    <p class="text-[11px] text-slate-500">Control completo de agenda y clínica</p>
                  </div>
                </div>

                <ul class="space-y-2 text-xs text-slate-700">
                  <li class="flex items-start gap-2">
                    <span class="text-sky-600 font-bold mt-0.5">✓</span>
                    <span><strong>Agenda y Calendario semanal:</strong> Visualiza citas por hora y duración real, con acceso al expediente del paciente.</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <span class="text-sky-600 font-bold mt-0.5">✓</span>
                    <span><strong>Reagendar o cancelar:</strong> Administra cambios de horario o cancelaciones en segundos.</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <span class="text-sky-600 font-bold mt-0.5">✓</span>
                    <span><strong>Servicios y bloqueos:</strong> Crea tipos de cita con duración, configura jornada, receso y días u horas cerradas.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div class="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                (click)="closeWelcomeModal()"
                class="flex-1 bg-teal-600 hover:bg-teal-500 text-white font-bold py-3.5 px-5 rounded-xl text-xs sm:text-sm transition cursor-pointer">
                Explorar como Paciente
              </button>
              <button
                (click)="enterDentistFromWelcome()"
                class="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-5 rounded-xl text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer">
                <svg class="w-4 h-4 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
                <span>Entrar como Dentista / Admin</span>
              </button>
            </div>
          </div>
        </div>
      }

      <!-- ========================================================= -->
      <!-- 1. LANDING PAGE HERO CON ACCESO CLARO A DENTISTA / ADMIN  -->
      <!-- ========================================================= -->
      @if (screen() === 'hero') {
        <section class="relative min-h-screen w-full overflow-hidden flex flex-col justify-between">
          <img
            src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1920&q=80"
            alt="Consultorio Clínica Demo"
            class="absolute inset-0 w-full h-full object-cover object-center scale-105 transition-transform duration-1000" />

          <!-- Sombreado lateral -->
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/90 to-slate-950/45 md:bg-gradient-to-r md:from-slate-950 md:via-slate-950/85 md:to-slate-950/30"></div>

          <!-- Barra superior visible con acceso a Guía y Panel Dentista / Admin -->
          <header class="relative z-20 w-full max-w-6xl mx-auto px-6 md:px-12 pt-6 flex flex-wrap items-center justify-between gap-3">
            <div class="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-white/15 backdrop-blur-md text-teal-300 text-xs font-semibold tracking-widest uppercase">
              <span class="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
              Clínica Demo
            </div>

            <div class="flex items-center gap-2.5">
              <button
                (click)="showWelcomeModal.set(true)"
                class="bg-slate-900/85 hover:bg-slate-800 text-slate-200 hover:text-white border border-white/15 backdrop-blur-md text-xs font-semibold px-3.5 py-2.5 rounded-xl inline-flex items-center gap-1.5 transition cursor-pointer">
                <svg class="w-4 h-4 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                </svg>
                <span>¿Qué incluye?</span>
              </button>

              <button
                (click)="openDentistView()"
                class="bg-white hover:bg-teal-50 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow-md inline-flex items-center gap-2 transition cursor-pointer">
                <svg class="w-4 h-4 text-teal-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
                <span>Panel Dentista / Admin</span>
              </button>
            </div>
          </header>

          <!-- Contenido central Hero -->
          <div class="relative z-10 w-full max-w-6xl mx-auto px-6 md:px-12 py-12 my-auto">
            <div class="max-w-xl space-y-6">
              <h1 class="animate-fade-up text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-[1.1] tracking-tight">
                Odontología de precisión con agenda <span class="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-emerald-400">inmediata</span>.
              </h1>

              <p class="animate-fade-up-delay text-base sm:text-lg text-slate-300 leading-relaxed">
                Seleccione el procedimiento requerido, elija el bloque horario disponible y reciba confirmación automática sin llamadas ni tiempos de espera.
              </p>

              <div class="animate-fade-up-delay pt-2 flex flex-wrap items-center gap-3.5">
                <button
                  (click)="goToServiceSelection()"
                  class="group relative inline-flex items-center gap-3 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-base px-8 py-4 rounded-xl shadow-lg shadow-teal-500/20 hover:shadow-teal-400/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer">
                  <span>Agendar cita</span>
                  <svg class="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                  </svg>
                </button>

                <button
                  (click)="openDentistView()"
                  class="inline-flex items-center gap-2.5 bg-slate-900/85 hover:bg-slate-800 text-white border border-slate-700 font-semibold text-sm px-6 py-4 rounded-xl backdrop-blur-md transition cursor-pointer">
                  <svg class="w-4 h-4 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
                  </svg>
                  <span>Entrar como Dentista / Admin</span>
                </button>
              </div>
            </div>
          </div>

          <div class="h-4"></div>
        </section>
      }

      <!-- ========================================================= -->
      <!-- 2. PASO 1 PACIENTE: SELECCIÓN DE TIPO DE CITA (TARJETAS)  -->
      <!-- ========================================================= -->
      @if (screen() === 'service') {
        <section class="min-h-screen bg-[#f6f6fb] py-12 px-4 flex flex-col items-center justify-center">
          <div class="w-full max-w-4xl animate-fade-up">
            <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <button
                  (click)="screen.set('hero')"
                  class="text-xs font-semibold text-slate-500 hover:text-slate-900 transition mb-3 inline-flex items-center gap-1.5 cursor-pointer">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                  </svg>
                  Volver al inicio
                </button>
                <p class="text-xs font-bold uppercase tracking-widest text-slate-400">Paso 1 de 3 · Clínica Demo</p>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Seleccione el tipo de cita</h2>
              </div>
              <p class="text-xs text-slate-500">Duración ajustada automáticamente en el calendario</p>
            </div>

            @if (services().length === 0) {
              <div class="p-10 text-center bg-white rounded-xl border border-slate-200 text-sm text-slate-500">
                No existen tipos de cita configurados en este momento.
              </div>
            } @else {
              <!-- Cuadrícula estilo tarjetas con cabecera degradada y pie blanco -->
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                @for (srv of services(); track srv.id; let i = $index) {
                  <button
                    (click)="selectService(srv)"
                    class="group text-left bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 border border-slate-200/70 flex flex-col cursor-pointer">

                    <!-- Cabecera visual con degradado y gráfico geométrico -->
                    <div
                      [ngClass]="getCardGradient(i)"
                      class="h-40 w-full p-6 flex items-center justify-center relative overflow-hidden">
                      @if (i % 3 === 0) {
                        <div class="w-36 space-y-2 opacity-50 group-hover:scale-105 transition-transform duration-300">
                          <div class="h-3 w-20 bg-white/80 rounded-sm"></div>
                          <div class="h-2 w-full bg-white/90 rounded-sm"></div>
                          <div class="h-2 w-28 bg-white/75 rounded-sm"></div>
                          <div class="h-2 w-24 bg-white/60 rounded-sm"></div>
                        </div>
                      } @else if (i % 3 === 1) {
                        <div class="w-36 flex items-center gap-3 opacity-55 group-hover:scale-105 transition-transform duration-300">
                          <div class="w-12 h-12 rounded-md bg-white/85 flex items-center justify-center shrink-0">
                            <div class="w-4 h-4 rounded-full bg-current opacity-40"></div>
                          </div>
                          <div class="flex-1 space-y-2">
                            <div class="h-2.5 w-full bg-white/90 rounded-sm"></div>
                            <div class="h-2 w-16 bg-white/75 rounded-sm"></div>
                            <div class="h-2 w-12 bg-white/60 rounded-sm"></div>
                          </div>
                        </div>
                      } @else {
                        <div class="w-36 space-y-2.5 opacity-55 group-hover:scale-105 transition-transform duration-300">
                          <div class="flex items-center gap-2">
                            <div class="w-2.5 h-2.5 rounded-full bg-white/90"></div>
                            <div class="h-2.5 flex-1 bg-white/85 rounded-sm"></div>
                          </div>
                          <div class="h-10 w-full bg-white/75 rounded-md"></div>
                        </div>
                      }

                      <span class="absolute top-3 right-3 text-[11px] font-bold tracking-wide bg-white/90 text-slate-800 px-2.5 py-1 rounded shadow-xs">
                        {{ formatDuration(srv.durationMinutes) }}
                      </span>
                    </div>

                    <!-- Pie blanco con tipografía editorial limpia -->
                    <div class="p-5 bg-white flex-1 flex flex-col justify-between">
                      <div>
                        <h3 class="font-serif font-semibold text-slate-800 text-lg leading-snug group-hover:text-teal-700 transition-colors">
                          {{ srv.name }}
                        </h3>
                        @if (srv.description) {
                          <p class="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                            {{ srv.description }}
                          </p>
                        }
                      </div>
                      <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-400 group-hover:text-teal-600 transition-colors">
                        <span>Seleccionar procedimiento</span>
                        <span>→</span>
                      </div>
                    </div>
                  </button>
                }
              </div>
            }
          </div>
        </section>
      }

      <!-- ========================================================= -->
      <!-- 3. PASO 2 PACIENTE: DATOS PERSONALES                      -->
      <!-- ========================================================= -->
      @if (screen() === 'form') {
        <section class="min-h-screen bg-[#f6f6fb] py-10 px-4 flex items-center justify-center">
          <div class="w-full max-w-lg bg-white rounded-2xl shadow-lg shadow-slate-200/70 border border-slate-200/80 p-6 sm:p-8 animate-fade-up">
            <button
              (click)="screen.set('service')"
              class="text-xs font-semibold text-slate-500 hover:text-slate-900 transition mb-4 inline-flex items-center gap-1.5 cursor-pointer">
              ← Cambiar procedimiento ({{ selectedService()?.name }})
            </button>

            <div class="mb-6">
              <span class="text-xs font-bold uppercase tracking-wider text-teal-700">Paso 2 de 3 · Clínica Demo</span>
              <h2 class="text-2xl font-bold text-slate-900 mt-1">Datos del paciente</h2>
              <p class="text-sm text-slate-500 mt-1">
                Procedimiento: <strong class="text-slate-800">{{ selectedService()?.name }}</strong> ({{ formatDuration(selectedService()?.durationMinutes || 30) }})
              </p>
            </div>

            <form (ngSubmit)="submitPersonalData()" class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1.5">Nombre *</label>
                  <input
                    type="text"
                    [(ngModel)]="firstName"
                    name="firstName"
                    placeholder="Nombre"
                    class="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 outline-none text-sm transition" />
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1.5">Apellido *</label>
                  <input
                    type="text"
                    [(ngModel)]="lastName"
                    name="lastName"
                    placeholder="Apellido"
                    class="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 outline-none text-sm transition" />
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1.5">Número de teléfono (8 dígitos) *</label>
                <div class="relative">
                  <input
                    type="tel"
                    [value]="patientPhone"
                    (input)="onPhoneInput($event)"
                    maxlength="9"
                    placeholder="0000-0000"
                    class="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 outline-none text-sm font-mono tracking-wider transition" />
                  <span class="absolute right-3.5 top-3 text-xs font-semibold"
                    [class]="phoneDigitsCount() === 8 ? 'text-emerald-700' : 'text-slate-400'">
                    {{ phoneDigitsCount() }}/8
                  </span>
                </div>
              </div>

              <div class="pt-1">
                <label class="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-slate-400 bg-slate-50/70 cursor-pointer transition select-none">
                  <input
                    type="checkbox"
                    [(ngModel)]="hasPreviousVisits"
                    name="hasPreviousVisits"
                    class="w-4 h-4 rounded accent-teal-700 cursor-pointer" />
                  <div>
                    <span class="text-sm font-bold text-slate-800 block">¿Ha asistido anteriormente?</span>
                    <span class="text-xs text-slate-500">Seleccione si cuenta con expediente previo en la clínica</span>
                  </div>
                </label>

                @if (hasPreviousVisits) {
                  <div class="mt-3 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 animate-fade-up">
                    <label class="block text-xs font-bold text-slate-800">
                      Historial clínico / Tratamientos previos *
                    </label>
                    <textarea
                      rows="3"
                      [(ngModel)]="clinicalHistory"
                      name="clinicalHistory"
                      placeholder="Indique los tratamientos o consultas realizadas anteriormente..."
                      class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white focus:border-teal-600 outline-none text-sm transition"></textarea>
                  </div>
                }
              </div>

              @if (formError()) {
                <div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {{ formError() }}
                </div>
              }

              <button
                type="submit"
                class="w-full mt-2 bg-slate-900 hover:bg-teal-700 text-white font-bold py-3.5 rounded-xl shadow-sm transition-all cursor-pointer">
                Continuar a selección de horario
              </button>
            </form>
          </div>
        </section>
      }

      <!-- ========================================================= -->
      <!-- 4. PASO 3 PACIENTE: CALENDARIO MENSUAL Y HORAS DINÁMICAS  -->
      <!-- ========================================================= -->
      @if (screen() === 'calendar') {
        <section class="min-h-screen bg-[#f6f6fb] py-8 px-4">
          <div class="max-w-4xl mx-auto animate-fade-up">
            <button
              (click)="screen.set('form')"
              class="text-xs font-semibold text-slate-500 hover:text-slate-900 transition mb-4 inline-flex items-center gap-1.5 cursor-pointer">
              ← Editar datos ({{ firstName }} {{ lastName }})
            </button>

            <div class="mb-6 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="text-xs font-bold uppercase tracking-wider text-teal-700">Paso 3 de 3 · Clínica Demo</span>
                <h2 class="text-2xl font-bold text-slate-900 mt-1">Seleccione fecha y hora</h2>
              </div>
              <div class="bg-white border border-slate-200 px-3.5 py-2 rounded-xl text-xs text-slate-700">
                <strong>{{ selectedService()?.name }}</strong> · Duración: <strong>{{ formatDuration(selectedService()?.durationMinutes || 30) }}</strong>
              </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <!-- CALENDARIO MENSUAL -->
              <div class="lg:col-span-7 bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div class="flex items-center justify-between mb-5">
                  <h3 class="text-lg font-bold text-slate-900 capitalize">{{ monthTitle() }}</h3>
                  <div class="flex gap-1.5">
                    <button
                      (click)="changeMonth(-1)"
                      class="w-9 h-9 rounded-lg border border-slate-200 hover:bg-slate-100 flex items-center justify-center font-bold text-slate-600 transition cursor-pointer">
                      ‹
                    </button>
                    <button
                      (click)="changeMonth(1)"
                      class="w-9 h-9 rounded-lg border border-slate-200 hover:bg-slate-100 flex items-center justify-center font-bold text-slate-600 transition cursor-pointer">
                      ›
                    </button>
                  </div>
                </div>

                <div class="grid grid-cols-7 text-center text-xs font-bold text-slate-400 mb-2">
                  <span>Dom</span><span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span><span>Sáb</span>
                </div>

                <div class="grid grid-cols-7 gap-1.5">
                  @for (day of calendarDays(); track day.dateStr) {
                    <button
                      [disabled]="day.isPast || !day.isCurrentMonth || day.isClosedDay"
                      (click)="selectDay(day)"
                      [title]="day.isClosedDay ? 'Cerrado' : ''"
                      [class]="
                        !day.isCurrentMonth
                          ? 'opacity-0 pointer-events-none'
                          : day.isPast
                            ? 'text-slate-300 bg-slate-50 cursor-not-allowed'
                            : day.isClosedDay
                              ? 'text-red-400 bg-red-50/50 line-through cursor-not-allowed'
                              : selectedDate() === day.dateStr
                                ? 'bg-slate-900 text-white font-bold shadow-sm'
                                : day.isToday
                                  ? 'bg-teal-50 text-teal-800 font-bold border border-teal-300 hover:bg-teal-100 cursor-pointer'
                                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/70 cursor-pointer'
                      "
                      class="aspect-square rounded-xl flex items-center justify-center text-sm transition-all duration-150">
                      {{ day.dayNumber }}
                    </button>
                  }
                </div>
              </div>

              <!-- VISTA DINÁMICA DEL DÍA -->
              <div class="lg:col-span-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                @if (!selectedDate()) {
                  <div class="py-16 text-center space-y-2">
                    <p class="font-bold text-slate-800 text-sm">Seleccione un día disponible</p>
                    <p class="text-xs text-slate-500">Se mostrarán los horarios disponibles para {{ formatDuration(selectedService()?.durationMinutes || 30) }}.</p>
                  </div>
                } @else {
                  <div class="animate-fade-up">
                    <div class="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                      <div>
                        <p class="text-xs font-bold uppercase text-slate-400">Disponibilidad</p>
                        <h4 class="text-base font-bold text-slate-900 mt-0.5">{{ selectedDate() }}</h4>
                      </div>
                      @if (!dayClosedMessage()) {
                        <span class="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-semibold">
                          {{ availableCount() }} disponibles
                        </span>
                      }
                    </div>

                    @if (loadingSlots()) {
                      <div class="py-10 text-center text-xs text-slate-400 animate-pulse">
                        Consultando horarios disponibles...
                      </div>
                    } @else if (dayClosedMessage()) {
                      <div class="py-10 px-4 text-center bg-red-50 border border-red-200 rounded-xl space-y-1">
                        <p class="font-bold text-red-800 text-sm">Clínica Cerrada</p>
                        <p class="text-xs text-red-600">{{ dayClosedMessage() }}</p>
                      </div>
                    } @else {
                      <div class="grid grid-cols-2 gap-2.5 mb-5 max-h-80 overflow-y-auto pr-1">
                        @for (slot of slots(); track slot.time) {
                          <button
                            [disabled]="!slot.available"
                            (click)="selectedSlot.set(slot.time)"
                            [class]="
                              !slot.available
                                ? 'bg-slate-100 text-slate-400 border-slate-200 line-through decoration-red-400 decoration-2 cursor-not-allowed opacity-70'
                                : selectedSlot() === slot.time
                                  ? 'bg-slate-900 text-white border-slate-900 font-bold shadow-sm'
                                  : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400 hover:bg-slate-50 cursor-pointer'
                            "
                            class="py-2.5 px-3 rounded-xl border text-xs transition-all flex flex-col items-start">
                            <span class="font-bold text-sm">{{ slot.time }} - {{ slot.endTime }}</span>
                            <span class="text-[10px] uppercase font-semibold opacity-75">
                              {{ slot.available ? 'Disponible' : 'Reservado' }}
                            </span>
                          </button>
                        }
                      </div>

                      @if (bookingError()) {
                        <p class="text-xs text-red-600 bg-red-50 p-2.5 rounded-xl mb-3">{{ bookingError() }}</p>
                      }

                      <button
                        [disabled]="!selectedSlot() || submitting()"
                        (click)="confirmBooking()"
                        class="w-full bg-teal-700 hover:bg-teal-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold py-3.5 rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed">
                        {{ submitting() ? 'Procesando...' : selectedSlot() ? 'Confirmar cita (' + selectedSlot() + ')' : 'Seleccione un horario' }}
                      </button>
                    }
                  </div>
                }
              </div>
            </div>
          </div>
        </section>
      }

      <!-- ========================================================= -->
      <!-- MODAL ANIMADO DE CITA ENVIADA (PACIENTE)                  -->
      <!-- ========================================================= -->
      @if (showSuccessModal()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div class="animate-modal-pop bg-white rounded-2xl max-w-md w-full p-7 text-center shadow-2xl border border-slate-200">
            <div class="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-4">
              <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            </div>

            <h3 class="text-xl font-bold text-slate-900">Cita enviada</h3>
            <p class="text-sm text-slate-500 mt-1">
              Su solicitud ha sido registrada en <strong>Clínica Demo</strong>.
            </p>

            <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 my-5 text-left text-sm space-y-2">
              <div class="flex justify-between">
                <span class="text-slate-500">Paciente:</span>
                <span class="font-bold text-slate-900">{{ firstName }} {{ lastName }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Procedimiento:</span>
                <span class="font-bold text-slate-900">{{ selectedService()?.name }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Duración:</span>
                <span class="font-semibold text-slate-700">{{ formatDuration(selectedService()?.durationMinutes || 30) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Fecha y hora:</span>
                <span class="font-bold text-teal-700">{{ selectedDate() }} · {{ selectedSlot() }}</span>
              </div>
            </div>

            <button
              (click)="closeModalAndReset()"
              class="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl transition cursor-pointer">
              Finalizar
            </button>
          </div>
        </div>
      }

      <!-- ========================================================= -->
      <!-- 5. PANEL DEL ODONTÓLOGO (ESTILO AGENDA / CALENDARIO)      -->
      <!-- ========================================================= -->
      @if (screen() === 'dentist') {
        <section class="min-h-screen bg-[#f8f9fb] py-6 px-4 sm:px-6">
          <div class="max-w-7xl mx-auto animate-fade-up space-y-5">

            <!-- Barra superior minimalista -->
            <div class="flex flex-wrap items-center justify-between gap-4">
              <!-- Switch izquierdo estilo List / Calendar + Config -->
              <div class="inline-flex bg-slate-200/70 p-1 rounded-xl border border-slate-200">
                <button
                  (click)="dentistTab.set('agenda')"
                  [class]="dentistTab() === 'agenda' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900 font-medium'"
                  class="px-4 py-2 rounded-lg text-xs inline-flex items-center gap-2 transition cursor-pointer">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                  </svg>
                  Agenda (Próximas)
                </button>
                <button
                  (click)="dentistTab.set('calendar')"
                  [class]="dentistTab() === 'calendar' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900 font-medium'"
                  class="px-4 py-2 rounded-lg text-xs inline-flex items-center gap-2 transition cursor-pointer">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
                  </svg>
                  Calendario
                </button>
              </div>

              <!-- Controles derechos: Guía, Tipos de cita, Horarios/Bloqueos y Vista Paciente -->
              <div class="flex flex-wrap items-center gap-2">
                <button
                  (click)="showWelcomeModal.set(true)"
                  class="px-3.5 py-2 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 hover:bg-teal-100 text-xs font-semibold transition cursor-pointer">
                  ¿Qué incluye?
                </button>
                <button
                  (click)="dentistTab.set('services')"
                  [class]="dentistTab() === 'services' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'"
                  class="px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer">
                  Tipos de Cita
                </button>
                <button
                  (click)="dentistTab.set('schedule')"
                  [class]="dentistTab() === 'schedule' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'"
                  class="px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer">
                  Horarios y Bloqueos
                </button>
                <button
                  (click)="screen.set('hero')"
                  class="px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 text-xs font-semibold transition cursor-pointer">
                  Vista Paciente
                </button>
              </div>
            </div>

            <!-- ======================================================= -->
            <!-- PESTAÑA 1: AGENDA (SOLO PRÓXIMAS CITAS POR TENER)       -->
            <!-- ======================================================= -->
            @if (dentistTab() === 'agenda') {
              <div class="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
                <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h2 class="text-lg font-bold text-slate-900">Agenda de Próximas Citas · Clínica Demo</h2>
                    <p class="text-xs text-slate-500">Listado cronológico exclusivo de citas activas programadas a futuro.</p>
                  </div>
                  <span class="text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200 px-3 py-1.5 rounded-lg">
                    {{ upcomingAppointments().length }} citas pendientes
                  </span>
                </div>

                @if (upcomingAppointments().length === 0) {
                  <div class="py-14 text-center text-sm text-slate-500">
                    No hay citas próximas programadas en la agenda.
                  </div>
                } @else {
                  <div class="divide-y divide-slate-100">
                    @for (appt of upcomingAppointments(); track appt.id) {
                      <div
                        (click)="openPatientModal(appt)"
                        class="py-4 px-3 hover:bg-slate-50 rounded-xl transition flex flex-wrap items-center justify-between gap-4 cursor-pointer">
                        <div class="flex items-center gap-4">
                          <div class="w-1.5 h-12 rounded-full bg-sky-500"></div>
                          <div>
                            <div class="flex items-center gap-2.5">
                              <span class="text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded">
                                {{ appt.date }} · {{ appt.timeSlot }} - {{ getEndTime(appt) }}
                              </span>
                              <span class="text-xs font-semibold text-teal-700">
                                {{ appt.service?.name || 'Consulta General' }}
                              </span>
                            </div>
                            <h3 class="font-bold text-slate-900 text-base mt-1">
                              {{ appt.firstName }} {{ appt.lastName }}
                            </h3>
                            <p class="text-xs text-slate-500">
                              Tel: <span class="font-mono">{{ appt.patientPhone }}</span> ·
                              {{ appt.hasPreviousVisits ? 'Paciente recurrente' : 'Primera consulta' }}
                            </p>
                          </div>
                        </div>

                        <div class="flex items-center gap-3">
                          <span class="px-3 py-1.5 rounded-md bg-sky-100/80 text-sky-800 text-xs font-semibold">
                            Programada
                          </span>
                          <span class="text-xs font-semibold text-slate-400">Ver ficha →</span>
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            }

            <!-- ======================================================= -->
            <!-- PESTAÑA 2: CALENDARIO SEMANAL HORARIO PROPORCIONAL      -->
            <!-- ======================================================= -->
            @if (dentistTab() === 'calendar') {
              <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <!-- Barra de navegación de semana y contador central -->
                <div class="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div class="flex items-center gap-2">
                    <button
                      (click)="shiftWeek(-7)"
                      class="w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer">
                      ‹
                    </button>
                    <div class="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 inline-flex items-center gap-2">
                      <svg class="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
                      </svg>
                      <span>{{ weekRangeLabel() }}</span>
                    </div>
                    <button
                      (click)="shiftWeek(7)"
                      class="w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer">
                      ›
                    </button>
                    <button
                      (click)="resetToCurrentWeek()"
                      class="ml-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 cursor-pointer">
                      Hoy
                    </button>
                  </div>

                  <!-- Contador central -->
                  <div class="text-sm text-slate-500">
                    <strong class="text-lg font-extrabold text-slate-900">{{ todayAppointmentsCount() }}</strong> citas hoy
                  </div>

                  <button
                    (click)="loadAppointments()"
                    class="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer">
                    Actualizar
                  </button>
                </div>

                <!-- Cuadrícula semanal continua (120px por hora = 2px por minuto) -->
                <div class="overflow-x-auto">
                  <div class="min-w-[860px]">
                    <!-- Encabezado de columnas -->
                    <div class="grid grid-cols-[84px_repeat(6,1fr)] border-b border-slate-200 bg-white">
                      <div class="py-3.5 px-2 text-center text-[11px] font-semibold text-slate-400 border-r border-slate-100">
                        GMT -6
                      </div>
                      @for (col of weekColumns(); track col.dateStr) {
                        <div
                          [class]="col.isToday ? 'text-sky-500' : 'text-slate-500'"
                          class="py-3.5 px-3 text-center text-xs font-bold tracking-wide uppercase border-r border-slate-100 last:border-r-0">
                          {{ col.shortLabel }}
                        </div>
                      }
                    </div>

                    <!-- Cuerpo de horas continuo -->
                    <div class="grid grid-cols-[84px_repeat(6,1fr)] bg-white">
                      <!-- Columna izquierda de horas -->
                      <div class="border-r border-slate-100">
                        @for (hour of calendarHours; track hour) {
                          <div class="h-[120px] py-3 px-2 text-center text-xs font-medium text-slate-400 border-b border-slate-100 last:border-b-0">
                            {{ hour }}
                          </div>
                        }
                      </div>

                      <!-- Columnas por día con bloques que abarcan toda su duración -->
                      @for (col of weekColumns(); track col.dateStr) {
                        <div class="relative border-r border-slate-100 last:border-r-0">
                          <!-- Líneas horizontales guía de cada hora -->
                          @for (hour of calendarHours; track hour) {
                            <div class="h-[120px] border-b border-slate-100 last:border-b-0"></div>
                          }

                          <!-- Tarjetas de citas posicionadas desde hora inicio hasta hora fin -->
                          @for (appt of getAppointmentsForDay(col.dateStr); track appt.id) {
                            <button
                              (click)="openPatientModal(appt)"
                              [style.top.px]="getAppointmentTopPx(appt)"
                              [style.height.px]="getAppointmentHeightPx(appt)"
                              class="absolute left-1.5 right-1.5 z-10 text-left bg-[#f8fafc] hover:bg-slate-100/95 border border-slate-200/90 rounded-xl p-2.5 transition flex gap-2.5 shadow-xs overflow-hidden cursor-pointer">
                              <!-- Barra lateral de color según estado -->
                              <div
                                [class]="
                                  appt.status === 'CANCELLED'
                                    ? 'bg-red-600'
                                    : isAppointmentPast(appt)
                                      ? 'bg-emerald-600'
                                      : 'bg-sky-500'
                                "
                                class="w-1 rounded-full shrink-0 self-stretch"></div>

                              <div class="flex-1 min-w-0 flex flex-col justify-between">
                                <div>
                                  <p class="text-[11px] font-medium text-slate-500 leading-tight">
                                    {{ appt.timeSlot }} - {{ getEndTime(appt) }}
                                  </p>
                                  <p class="text-xs font-bold text-slate-900 truncate mt-0.5 leading-tight">
                                    {{ appt.firstName }} {{ appt.lastName }}
                                  </p>
                                  <p class="text-[11px] text-slate-500 truncate leading-tight mt-0.5">
                                    {{ appt.service?.name || 'Consulta General' }}
                                  </p>
                                </div>

                                <!-- Badge inferior de estado -->
                                <div class="mt-1.5">
                                  @if (appt.status === 'CANCELLED') {
                                    <span class="w-full inline-flex items-center justify-center gap-1 py-0.5 px-2 rounded-md bg-red-100/80 text-red-700 text-[11px] font-semibold">
                                      <span>×</span> Cancelada
                                    </span>
                                  } @else if (isAppointmentPast(appt)) {
                                    <span class="w-full inline-flex items-center justify-center gap-1 py-0.5 px-2 rounded-md bg-emerald-100/80 text-emerald-800 text-[11px] font-semibold">
                                      <span>✓</span> Completada
                                    </span>
                                  } @else {
                                    <span class="w-full inline-flex items-center justify-center gap-1 py-0.5 px-2 rounded-md bg-sky-100/85 text-sky-800 text-[11px] font-semibold">
                                      <span>○</span> Programada
                                    </span>
                                  }
                                </div>
                              </div>
                            </button>
                          }
                        </div>
                      }
                    </div>
                  </div>
                </div>
              </div>
            }

            <!-- ======================================================= -->
            <!-- PESTAÑA 3: CREACIÓN DE TIPOS DE CITA Y DURACIÓN         -->
            <!-- ======================================================= -->
            @if (dentistTab() === 'services') {
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div class="lg:col-span-5 bg-white rounded-2xl p-6 shadow-xs border border-slate-200 space-y-4">
                  <h3 class="text-lg font-bold text-slate-900">Nuevo Tipo de Cita</h3>
                  <p class="text-xs text-slate-500">Defina el procedimiento y la duración exacta que ocupará en el calendario.</p>

                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Nombre del procedimiento *</label>
                    <input
                      type="text"
                      [(ngModel)]="newServiceName"
                      placeholder="Ej. Blanqueamiento de dientes"
                      class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-slate-900 outline-none" />
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Duración en agenda *</label>
                    <select
                      [(ngModel)]="newServiceDuration"
                      class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:border-slate-900 outline-none">
                      <option [ngValue]="30">30 minutos</option>
                      <option [ngValue]="60">1 hora</option>
                      <option [ngValue]="90">1 hora 30 minutos</option>
                      <option [ngValue]="120">2 horas</option>
                      <option [ngValue]="180">3 horas</option>
                    </select>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Descripción</label>
                    <textarea
                      rows="2"
                      [(ngModel)]="newServiceDesc"
                      placeholder="Descripción visible para el paciente..."
                      class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-slate-900 outline-none"></textarea>
                  </div>

                  <button
                    (click)="createService()"
                    class="w-full bg-slate-900 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-sm transition cursor-pointer">
                    Guardar Tipo de Cita
                  </button>
                </div>

                <div class="lg:col-span-7 bg-white rounded-2xl p-6 shadow-xs border border-slate-200 space-y-3">
                  <h3 class="text-lg font-bold text-slate-900">Procedimientos Configurados</h3>
                  <p class="text-xs text-slate-500 mb-4">Opciones disponibles actualmente para los pacientes de Clínica Demo.</p>

                  @for (srv of services(); track srv.id) {
                    <div class="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
                      <div>
                        <div class="flex items-center gap-2.5">
                          <h4 class="font-bold text-slate-900 text-sm">{{ srv.name }}</h4>
                          <span class="text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded">
                            {{ formatDuration(srv.durationMinutes) }}
                          </span>
                        </div>
                        <p class="text-xs text-slate-500 mt-1">{{ srv.description || 'Sin descripción' }}</p>
                      </div>
                      <button
                        (click)="deleteService(srv.id)"
                        class="text-xs text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg font-bold transition cursor-pointer">
                        Eliminar
                      </button>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- ======================================================= -->
            <!-- PESTAÑA 4: DÍAS Y HORAS ESPECÍFICAS CERRADAS            -->
            <!-- ======================================================= -->
            @if (dentistTab() === 'schedule') {
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Horario general y días semanales cerrados -->
                <div class="lg:col-span-5 bg-white rounded-2xl p-6 shadow-xs border border-slate-200 space-y-5">
                  <div>
                    <h3 class="text-lg font-bold text-slate-900">Jornada Habitual</h3>
                    <p class="text-xs text-slate-500">Horario base de atención y días fijos de cierre semanal.</p>
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-bold text-slate-700 mb-1">Apertura</label>
                      <input type="time" [(ngModel)]="schedOpenTime" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                    </div>
                    <div>
                      <label class="block text-xs font-bold text-slate-700 mb-1">Cierre</label>
                      <input type="time" [(ngModel)]="schedCloseTime" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                    </div>
                    <div>
                      <label class="block text-xs font-bold text-slate-700 mb-1">Inicio receso</label>
                      <input type="time" [(ngModel)]="schedLunchStart" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                    </div>
                    <div>
                      <label class="block text-xs font-bold text-slate-700 mb-1">Fin receso</label>
                      <input type="time" [(ngModel)]="schedLunchEnd" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-2">Días de la semana cerrados:</label>
                    <div class="flex flex-wrap gap-2">
                      @for (wd of weekDaysList; track wd.value) {
                        <button
                          type="button"
                          (click)="toggleClosedWeekday(wd.value)"
                          [class]="closedWeekdaysSet().has(wd.value) ? 'bg-red-600 text-white border-red-600' : 'bg-slate-50 text-slate-700 border-slate-200'"
                          class="px-3 py-1.5 rounded-lg border text-xs font-bold transition cursor-pointer">
                          {{ wd.label }}
                        </button>
                      }
                    </div>
                  </div>

                  <button
                    (click)="saveSchedule()"
                    class="w-full bg-slate-900 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-sm transition cursor-pointer">
                    Guardar Jornada
                  </button>
                </div>

                <!-- Fechas específicas cerradas (Día completo o por horas específicas) -->
                <div class="lg:col-span-7 bg-white rounded-2xl p-6 shadow-xs border border-slate-200 space-y-4">
                  <div>
                    <h3 class="text-lg font-bold text-slate-900">Cierres por Fecha u Horas Específicas</h3>
                    <p class="text-xs text-slate-500">Bloquee una fecha completa o únicamente un rango de horas puntual.</p>
                  </div>

                  <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">Fecha *</label>
                        <input
                          type="date"
                          [(ngModel)]="newClosedDate"
                          class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white" />
                      </div>
                      <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">Tipo de cierre</label>
                        <select
                          [(ngModel)]="newClosedFullDay"
                          class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
                          <option [ngValue]="true">Todo el día cerrado</option>
                          <option [ngValue]="false">Solo horas específicas</option>
                        </select>
                      </div>
                    </div>

                    @if (!newClosedFullDay) {
                      <div class="grid grid-cols-2 gap-3 animate-fade-up">
                        <div>
                          <label class="block text-xs font-bold text-slate-700 mb-1">Desde hora *</label>
                          <input
                            type="time"
                            [(ngModel)]="newClosedStartTime"
                            class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white" />
                        </div>
                        <div>
                          <label class="block text-xs font-bold text-slate-700 mb-1">Hasta hora *</label>
                          <input
                            type="time"
                            [(ngModel)]="newClosedEndTime"
                            class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white" />
                        </div>
                      </div>
                    }

                    <div class="flex flex-wrap gap-2">
                      <input
                        type="text"
                        [(ngModel)]="newClosedReason"
                        placeholder="Motivo (opcional)"
                        class="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white" />
                      <button
                        (click)="addClosedDate()"
                        class="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer">
                        Aplicar bloqueo
                      </button>
                    </div>
                  </div>

                  <div class="space-y-2 pt-1">
                    @if (closedDates().length === 0) {
                      <p class="text-xs text-slate-400">No hay bloqueos programados.</p>
                    }
                    @for (cd of closedDates(); track cd.id) {
                      <div class="flex items-center justify-between p-3 rounded-xl bg-red-50/70 border border-red-200/80 text-xs">
                        <div>
                          <span class="font-bold text-red-900">{{ cd.date }}</span>
                          <span class="ml-2 px-2 py-0.5 rounded bg-white border border-red-200 text-red-800 font-semibold">
                            {{ cd.fullDay ? 'Todo el día' : cd.startTime + ' a ' + cd.endTime }}
                          </span>
                          <span class="text-red-700 ml-2">{{ cd.reason }}</span>
                        </div>
                        <button
                          (click)="removeClosedDate(cd.id)"
                          class="text-red-800 hover:underline font-bold cursor-pointer">
                          Quitar
                        </button>
                      </div>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
        </section>
      }

      <!-- ========================================================= -->
      <!-- MODAL DETALLE DE PACIENTE EN AGENDA DEL ODONTÓLOGO        -->
      <!-- ========================================================= -->
      @if (selectedApptModal(); as appt) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div class="animate-modal-pop bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5">
            <div class="flex items-start justify-between gap-3">
              <div>
                <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Expediente de Cita</span>
                <h3 class="text-2xl font-bold text-slate-900 mt-0.5">{{ appt.firstName }} {{ appt.lastName }}</h3>
              </div>
              <button
                (click)="closePatientModal()"
                class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold cursor-pointer">
                ×
              </button>
            </div>

            <div class="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2.5 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-500">Teléfono:</span>
                <span class="font-mono font-bold text-slate-900">{{ appt.patientPhone }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Procedimiento:</span>
                <span class="font-bold text-teal-700">{{ appt.service?.name || 'Consulta General' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Duración:</span>
                <span class="font-semibold text-slate-800">{{ formatDuration(appt.durationMinutes) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Horario:</span>
                <span class="font-bold text-slate-900">{{ appt.date }} · {{ appt.timeSlot }} - {{ getEndTime(appt) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Estado:</span>
                <span class="font-bold" [class]="appt.status === 'CANCELLED' ? 'text-red-600' : isAppointmentPast(appt) ? 'text-amber-700' : 'text-sky-700'">
                  {{ appt.status === 'CANCELLED' ? 'Cancelada' : isAppointmentPast(appt) ? 'Fecha pasada' : 'Programada' }}
                </span>
              </div>
            </div>

            <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-1">
              <p class="font-bold text-slate-900">Antecedentes clínicos reportados:</p>
              <p class="text-slate-600 leading-relaxed">
                {{ appt.hasPreviousVisits && appt.clinicalHistory ? appt.clinicalHistory : 'Paciente de primera vez sin historial previo registrado.' }}
              </p>
            </div>

            @if (appt.status !== 'CANCELLED' && isAppointmentPast(appt)) {
              <div class="pt-2 border-t border-slate-100 space-y-3">
                <p class="text-xs font-bold text-amber-800">La fecha de esta cita ya transcurrió. Seleccione una acción:</p>

                @if (!showRescheduleBox()) {
                  <div class="flex gap-3">
                    <button
                      (click)="initReschedule(appt)"
                      class="flex-1 bg-slate-900 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-xs transition cursor-pointer">
                      Reagendar cita
                    </button>
                    <button
                      (click)="cancelAppointment(appt.id)"
                      class="flex-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold py-3 rounded-xl text-xs transition cursor-pointer">
                      Cancelar cita
                    </button>
                  </div>
                } @else {
                  <div class="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3 animate-fade-up">
                    <div class="grid grid-cols-2 gap-2.5">
                      <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Nueva fecha</label>
                        <input type="date" [(ngModel)]="rescheduleDate" [min]="todayStr" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white" />
                      </div>
                      <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Nueva hora</label>
                        <input type="time" [(ngModel)]="rescheduleTime" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white" />
                      </div>
                    </div>
                    <div class="flex gap-2">
                      <button
                        (click)="confirmReschedule(appt.id)"
                        class="flex-1 bg-slate-900 hover:bg-teal-700 text-white font-bold py-2.5 rounded-lg text-xs transition cursor-pointer">
                        Confirmar cambio
                      </button>
                      <button
                        (click)="showRescheduleBox.set(false)"
                        class="px-3 py-2 text-xs font-semibold text-slate-500 cursor-pointer">
                        Cancelar
                      </button>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class App implements OnInit {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';

  // Modal de bienvenida al entrar
  showWelcomeModal = signal<boolean>(true);

  // Navegación principal
  screen = signal<'hero' | 'service' | 'form' | 'calendar' | 'dentist'>('hero');
  dentistTab = signal<'agenda' | 'calendar' | 'services' | 'schedule'>('agenda');

  // Catálogo de servicios
  services = signal<DentalService[]>([]);
  selectedService = signal<DentalService | null>(null);

  // Datos personales paciente
  firstName = '';
  lastName = '';
  patientPhone = '';
  hasPreviousVisits = false;
  clinicalHistory = '';
  formError = signal<string>('');

  // Calendario paciente
  currentMonth = signal<Date>(new Date());
  selectedDate = signal<string>('');
  slots = signal<TimeSlot[]>([]);
  dayClosedMessage = signal<string>('');
  selectedSlot = signal<string>('');
  loadingSlots = signal<boolean>(false);
  submitting = signal<boolean>(false);
  bookingError = signal<string>('');
  showSuccessModal = signal<boolean>(false);

  // Agenda y calendario semanal odontólogo
  appointments = signal<Appointment[]>([]);
  weekStart = signal<Date>(this.getMondayOfWeek(new Date()));
  calendarHours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
  selectedApptModal = signal<Appointment | null>(null);
  showRescheduleBox = signal<boolean>(false);
  rescheduleDate = '';
  rescheduleTime = '09:00';
  todayStr = this.toLocalDateStr(new Date());

  // Form nuevo servicio
  newServiceName = '';
  newServiceDuration = 30;
  newServiceDesc = '';

  // Configuración de días y horarios
  schedule = signal<ClinicSchedule | null>(null);
  closedDates = signal<ClosedDate[]>([]);
  schedOpenTime = '08:00';
  schedCloseTime = '17:00';
  schedLunchStart = '12:00';
  schedLunchEnd = '13:30';
  closedWeekdaysSet = signal<Set<number>>(new Set([0]));

  // Bloqueos puntuales (día completo o por rango horario)
  newClosedDate = '';
  newClosedFullDay = true;
  newClosedStartTime = '14:00';
  newClosedEndTime = '16:00';
  newClosedReason = '';

  weekDaysList = [
    { value: 1, label: 'Lun' },
    { value: 2, label: 'Mar' },
    { value: 3, label: 'Mié' },
    { value: 4, label: 'Jue' },
    { value: 5, label: 'Vie' },
    { value: 6, label: 'Sáb' },
    { value: 0, label: 'Dom' },
  ];

  phoneDigitsCount = computed(() => this.patientPhone.replace(/\D/g, '').length);
  availableCount = computed(() => this.slots().filter((s) => s.available).length);

  monthTitle = computed(() =>
    this.currentMonth().toLocaleDateString('es-NI', { month: 'long', year: 'numeric' }),
  );

  calendarDays = computed<CalendarDay[]>(() => this.buildMonthGrid(this.currentMonth()));

  // Solo citas activas futuras para la vista Agenda
  upcomingAppointments = computed(() => {
    const now = new Date();
    return this.appointments().filter((a) => {
      if (a.status === 'CANCELLED') return false;
      const dt = new Date(`${a.date}T${a.timeSlot}:00`);
      return dt >= now;
    });
  });

  todayAppointmentsCount = computed(() => {
    return this.appointments().filter((a) => a.date === this.todayStr && a.status !== 'CANCELLED').length;
  });

  weekColumns = computed<WeekDayColumn[]>(() => {
    const start = this.weekStart();
    const cols: WeekDayColumn[] = [];
    const dayNames = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];

    for (let i = 0; i < 6; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const dateStr = this.toLocalDateStr(d);
      cols.push({
        dateStr,
        shortLabel: `${dayNames[d.getDay()]} ${d.getDate()}`,
        isToday: dateStr === this.todayStr,
      });
    }
    return cols;
  });

  weekRangeLabel = computed(() => {
    const start = this.weekStart();
    return start.toLocaleDateString('es-NI', { month: 'long', day: 'numeric', year: 'numeric' });
  });

  ngOnInit() {
    this.loadServices();
    this.loadScheduleConfig();
    this.loadAppointments();
  }

  closeWelcomeModal() {
    this.showWelcomeModal.set(false);
  }

  enterDentistFromWelcome() {
    this.showWelcomeModal.set(false);
    this.openDentistView();
  }

  private toLocalDateStr(d: Date): string {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  private getMondayOfWeek(d: Date): Date {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    date.setDate(diff);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  getCardGradient(index: number): string {
    const gradients = [
      'bg-gradient-to-br from-[#ff9a76] to-[#ffdf8e] text-amber-900',
      'bg-gradient-to-br from-[#ff477e] to-[#ff858d] text-rose-950',
      'bg-gradient-to-br from-[#a855f7] to-[#f43f5e] text-purple-950',
      'bg-gradient-to-br from-[#f0abfc] to-[#a855f7] text-fuchsia-950',
      'bg-gradient-to-br from-[#7dd3fc] to-[#e879f9] text-sky-950',
      'bg-gradient-to-br from-[#6ee7b7] to-[#67e8f9] text-teal-950',
    ];
    return gradients[index % gradients.length];
  }

  private buildMonthGrid(base: Date): CalendarDay[] {
    const year = base.getFullYear();
    const month = base.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const fullDayClosedSet = new Set(
      this.closedDates()
        .filter((c) => c.fullDay)
        .map((c) => c.date),
    );
    const closedWd = this.closedWeekdaysSet();

    const cells: CalendarDay[] = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ dateStr: `empty-${i}`, dayNumber: 0, isCurrentMonth: false, isPast: true, isToday: false, isClosedDay: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(year, month, d);
      const dateStr = this.toLocalDateStr(cellDate);
      const isClosedDay = closedWd.has(cellDate.getDay()) || fullDayClosedSet.has(dateStr);

      cells.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: true,
        isPast: cellDate < today,
        isToday: cellDate.getTime() === today.getTime(),
        isClosedDay,
      });
    }
    return cells;
  }

  formatDuration(mins: number): string {
    if (mins < 60) return `${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m === 0 ? `${h} ${h === 1 ? 'hora' : 'horas'}` : `${h}h ${m}m`;
  }

  getEndTime(appt: Appointment): string {
    const [h, m] = appt.timeSlot.split(':').map(Number);
    const total = h * 60 + m + (appt.durationMinutes || 30);
    const eh = Math.floor(total / 60);
    const em = total % 60;
    return `${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}`;
  }

  // ===== Navegación Paciente =====
  goToServiceSelection() {
    this.loadServices();
    this.screen.set('service');
  }

  selectService(srv: DentalService) {
    this.selectedService.set(srv);
    this.formError.set('');
    this.screen.set('form');
  }

  onPhoneInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 8);
    this.patientPhone = digits.length > 4 ? `${digits.slice(0, 4)}-${digits.slice(4)}` : digits;
    input.value = this.patientPhone;
  }

  submitPersonalData() {
    this.formError.set('');
    if (this.firstName.trim().length < 2 || this.lastName.trim().length < 2) {
      this.formError.set('Ingrese un nombre y apellido válidos.');
      return;
    }
    if (!/^\d{4}-\d{4}$/.test(this.patientPhone)) {
      this.formError.set('El teléfono debe contener 8 dígitos (0000-0000).');
      return;
    }
    if (this.hasPreviousVisits && this.clinicalHistory.trim().length < 5) {
      this.formError.set('Por favor ingrese sus antecedentes o consultas anteriores.');
      return;
    }
    this.selectedDate.set('');
    this.selectedSlot.set('');
    this.screen.set('calendar');
  }

  changeMonth(delta: number) {
    const cur = this.currentMonth();
    this.currentMonth.set(new Date(cur.getFullYear(), cur.getMonth() + delta, 1));
  }

  selectDay(day: CalendarDay) {
    if (day.isPast || !day.isCurrentMonth || day.isClosedDay) return;
    this.selectedDate.set(day.dateStr);
    this.selectedSlot.set('');
    this.bookingError.set('');
    this.dayClosedMessage.set('');
    this.loadingSlots.set(true);

    const duration = this.selectedService()?.durationMinutes || 30;
    this.http
      .get<SlotsResponse>(`${this.apiUrl}/slots`, {
        params: { date: day.dateStr, duration: String(duration) },
      })
      .subscribe({
        next: (res) => {
          this.loadingSlots.set(false);
          if (res.closed) {
            this.dayClosedMessage.set(res.reason);
            this.slots.set([]);
          } else {
            this.slots.set(res.slots || []);
          }
        },
        error: () => {
          this.loadingSlots.set(false);
          this.bookingError.set('No se pudieron cargar los horarios.');
        },
      });
  }

  confirmBooking() {
    if (!this.selectedDate() || !this.selectedSlot() || !this.selectedService()) return;
    this.submitting.set(true);
    this.bookingError.set('');

    this.http
      .post<Appointment>(`${this.apiUrl}/appointments`, {
        firstName: this.firstName.trim(),
        lastName: this.lastName.trim(),
        patientPhone: this.patientPhone,
        hasPreviousVisits: this.hasPreviousVisits,
        clinicalHistory: this.clinicalHistory.trim(),
        date: this.selectedDate(),
        timeSlot: this.selectedSlot(),
        serviceId: this.selectedService()!.id,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.showSuccessModal.set(true);
          this.loadAppointments();
        },
        error: (err) => {
          this.submitting.set(false);
          this.bookingError.set(err.error?.message || 'No se pudo confirmar la cita.');
        },
      });
  }

  closeModalAndReset() {
    this.showSuccessModal.set(false);
    this.firstName = '';
    this.lastName = '';
    this.patientPhone = '';
    this.hasPreviousVisits = false;
    this.clinicalHistory = '';
    this.selectedDate.set('');
    this.selectedSlot.set('');
    this.selectedService.set(null);
    this.screen.set('hero');
  }

  // ===== Funciones Odontólogo =====
  openDentistView() {
    this.loadServices();
    this.loadScheduleConfig();
    this.loadAppointments();
    this.screen.set('dentist');
  }

  loadServices() {
    this.http.get<DentalService[]>(`${this.apiUrl}/services`).subscribe((res) => this.services.set(res));
  }

  createService() {
    if (!this.newServiceName.trim()) return;
    this.http
      .post(`${this.apiUrl}/services`, {
        name: this.newServiceName,
        description: this.newServiceDesc,
        durationMinutes: this.newServiceDuration,
      })
      .subscribe(() => {
        this.newServiceName = '';
        this.newServiceDesc = '';
        this.newServiceDuration = 30;
        this.loadServices();
      });
  }

  deleteService(id: number) {
    this.http.delete(`${this.apiUrl}/services/${id}`).subscribe(() => this.loadServices());
  }

  loadScheduleConfig() {
    this.http
      .get<{ schedule: ClinicSchedule; closedDates: ClosedDate[] }>(`${this.apiUrl}/schedule`)
      .subscribe((res) => {
        this.schedule.set(res.schedule);
        this.closedDates.set(res.closedDates || []);
        if (res.schedule) {
          this.schedOpenTime = res.schedule.openTime;
          this.schedCloseTime = res.schedule.closeTime;
          this.schedLunchStart = res.schedule.lunchStart;
          this.schedLunchEnd = res.schedule.lunchEnd;
          const arr = res.schedule.closedWeekdays
            ? res.schedule.closedWeekdays.split(',').filter(Boolean).map(Number)
            : [];
          this.closedWeekdaysSet.set(new Set(arr));
        }
      });
  }

  toggleClosedWeekday(dayNum: number) {
    const next = new Set(this.closedWeekdaysSet());
    if (next.has(dayNum)) next.delete(dayNum);
    else next.add(dayNum);
    this.closedWeekdaysSet.set(next);
  }

  saveSchedule() {
    this.http
      .put(`${this.apiUrl}/schedule`, {
        openTime: this.schedOpenTime,
        closeTime: this.schedCloseTime,
        lunchStart: this.schedLunchStart,
        lunchEnd: this.schedLunchEnd,
        closedWeekdays: Array.from(this.closedWeekdaysSet()),
      })
      .subscribe(() => {
        this.loadScheduleConfig();
        alert('Jornada actualizada correctamente.');
      });
  }

  addClosedDate() {
    if (!this.newClosedDate) return;
    this.http
      .post(`${this.apiUrl}/closed-dates`, {
        date: this.newClosedDate,
        fullDay: this.newClosedFullDay,
        startTime: this.newClosedFullDay ? '' : this.newClosedStartTime,
        endTime: this.newClosedFullDay ? '' : this.newClosedEndTime,
        reason: this.newClosedReason || (this.newClosedFullDay ? 'Día cerrado' : 'Horario bloqueado'),
      })
      .subscribe({
        next: () => {
          this.newClosedDate = '';
          this.newClosedReason = '';
          this.loadScheduleConfig();
        },
        error: (err) => alert(err.error?.message || 'Error al registrar bloqueo'),
      });
  }

  removeClosedDate(id: number) {
    this.http.delete(`${this.apiUrl}/closed-dates/${id}`).subscribe(() => this.loadScheduleConfig());
  }

  loadAppointments() {
    this.http.get<Appointment[]>(`${this.apiUrl}/appointments`).subscribe((res) => this.appointments.set(res));
  }

  shiftWeek(days: number) {
    const next = new Date(this.weekStart());
    next.setDate(next.getDate() + days);
    this.weekStart.set(next);
  }

  resetToCurrentWeek() {
    this.weekStart.set(this.getMondayOfWeek(new Date()));
  }

  getAppointmentsForDay(dateStr: string): Appointment[] {
    return this.appointments().filter((a) => a.date === dateStr);
  }

  getAppointmentTopPx(appt: Appointment): number {
    const startHourBase = Number(this.calendarHours[0].split(':')[0]); // 8 (08:00)
    const [h, m] = appt.timeSlot.split(':').map(Number);
    const minutesFromStart = Math.max(0, (h - startHourBase) * 60 + m);
    // 120px por hora = 2px por minuto + 4px de margen superior
    return minutesFromStart * 2 + 4;
  }

  getAppointmentHeightPx(appt: Appointment): number {
    const duration = appt.durationMinutes || 30;
    const totalGridMinutes = this.calendarHours.length * 60;
    const startHourBase = Number(this.calendarHours[0].split(':')[0]);
    const [h, m] = appt.timeSlot.split(':').map(Number);
    const startOffset = Math.max(0, (h - startHourBase) * 60 + m);
    const clampedDuration = Math.min(duration, Math.max(30, totalGridMinutes - startOffset));
    // 2px por minuto menos 8px de separación vertical entre bloques
    return Math.max(88, clampedDuration * 2 - 8);
  }

  openPatientModal(appt: Appointment) {
    this.selectedApptModal.set(appt);
    this.showRescheduleBox.set(false);
  }

  closePatientModal() {
    this.selectedApptModal.set(null);
    this.showRescheduleBox.set(false);
  }

  isAppointmentPast(appt: Appointment): boolean {
    const apptDateTime = new Date(`${appt.date}T${appt.timeSlot}:00`);
    return apptDateTime < new Date();
  }

  cancelAppointment(id: number) {
    this.http.patch(`${this.apiUrl}/appointments/${id}/cancel`, {}).subscribe(() => {
      this.loadAppointments();
      this.closePatientModal();
    });
  }

  initReschedule(appt: Appointment) {
    this.showRescheduleBox.set(true);
    this.rescheduleDate = this.todayStr;
    this.rescheduleTime = appt.timeSlot;
  }

  confirmReschedule(id: number) {
    this.http
      .patch(`${this.apiUrl}/appointments/${id}/reschedule`, {
        date: this.rescheduleDate,
        timeSlot: this.rescheduleTime,
      })
      .subscribe({
        next: () => {
          this.loadAppointments();
          this.closePatientModal();
        },
        error: (err) => alert(err.error?.message || 'Error al reagendar'),
      });
  }
}