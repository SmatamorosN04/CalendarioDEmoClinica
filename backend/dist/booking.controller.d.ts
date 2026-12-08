import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { DentalService, Appointment, ClinicSchedule, ClosedDate } from './entities.js';
export declare class BookingController implements OnModuleInit {
    private serviceRepo;
    private apptRepo;
    private scheduleRepo;
    private closedDateRepo;
    constructor(serviceRepo: Repository<DentalService>, apptRepo: Repository<Appointment>, scheduleRepo: Repository<ClinicSchedule>, closedDateRepo: Repository<ClosedDate>);
    onModuleInit(): Promise<void>;
    getServices(): Promise<DentalService[]>;
    createService(body: {
        name: string;
        description?: string;
        durationMinutes: number;
    }): Promise<DentalService>;
    deleteService(id: string): Promise<{
        deleted: boolean;
    }>;
    getScheduleConfig(): Promise<{
        schedule: ClinicSchedule;
        closedDates: ClosedDate[];
    }>;
    updateSchedule(body: {
        openTime: string;
        closeTime: string;
        lunchStart: string;
        lunchEnd: string;
        closedWeekdays: number[];
    }): Promise<ClinicSchedule>;
    addClosedDate(body: {
        date: string;
        fullDay: boolean;
        startTime?: string;
        endTime?: string;
        reason?: string;
    }): Promise<ClosedDate>;
    removeClosedDate(id: string): Promise<{
        deleted: boolean;
    }>;
    getAvailableSlots(date: string, durationQuery?: string): Promise<{
        closed: boolean;
        reason: string;
        slots: {
            time: string;
            endTime: string;
            available: boolean;
        }[];
    }>;
    getAppointments(date?: string): Promise<Appointment[]>;
    createAppointment(body: {
        firstName: string;
        lastName: string;
        patientPhone: string;
        hasPreviousVisits?: boolean;
        clinicalHistory?: string;
        date: string;
        timeSlot: string;
        serviceId: number;
    }): Promise<Appointment>;
    cancelAppointment(id: string): Promise<Appointment>;
    rescheduleAppointment(id: string, body: {
        date: string;
        timeSlot: string;
    }): Promise<Appointment>;
}
