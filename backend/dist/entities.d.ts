export declare class DentalService {
    id: number;
    name: string;
    description: string;
    durationMinutes: number;
}
export declare class Appointment {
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
    status: string;
}
export declare class ClinicSchedule {
    id: number;
    openTime: string;
    closeTime: string;
    lunchStart: string;
    lunchEnd: string;
    closedWeekdays: string;
}
export declare class ClosedDate {
    id: number;
    date: string;
    fullDay: boolean;
    startTime: string;
    endTime: string;
    reason: string;
}
