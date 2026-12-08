var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
let DentalService = class DentalService {
    id;
    name;
    description;
    durationMinutes;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], DentalService.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], DentalService.prototype, "name", void 0);
__decorate([
    Column({ default: '' }),
    __metadata("design:type", String)
], DentalService.prototype, "description", void 0);
__decorate([
    Column({ default: 30 }),
    __metadata("design:type", Number)
], DentalService.prototype, "durationMinutes", void 0);
DentalService = __decorate([
    Entity()
], DentalService);
export { DentalService };
let Appointment = class Appointment {
    id;
    firstName;
    lastName;
    patientPhone;
    hasPreviousVisits;
    clinicalHistory;
    date;
    timeSlot;
    durationMinutes;
    service;
    status;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Appointment.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], Appointment.prototype, "firstName", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], Appointment.prototype, "lastName", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], Appointment.prototype, "patientPhone", void 0);
__decorate([
    Column({ default: false }),
    __metadata("design:type", Boolean)
], Appointment.prototype, "hasPreviousVisits", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Appointment.prototype, "clinicalHistory", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], Appointment.prototype, "date", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], Appointment.prototype, "timeSlot", void 0);
__decorate([
    Column({ default: 30 }),
    __metadata("design:type", Number)
], Appointment.prototype, "durationMinutes", void 0);
__decorate([
    ManyToOne(() => DentalService, { eager: true, nullable: true, onDelete: 'SET NULL' }),
    __metadata("design:type", Object)
], Appointment.prototype, "service", void 0);
__decorate([
    Column({ default: 'CONFIRMED' }),
    __metadata("design:type", String)
], Appointment.prototype, "status", void 0);
Appointment = __decorate([
    Entity()
], Appointment);
export { Appointment };
let ClinicSchedule = class ClinicSchedule {
    id;
    openTime;
    closeTime;
    lunchStart;
    lunchEnd;
    closedWeekdays;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], ClinicSchedule.prototype, "id", void 0);
__decorate([
    Column({ default: '08:00' }),
    __metadata("design:type", String)
], ClinicSchedule.prototype, "openTime", void 0);
__decorate([
    Column({ default: '17:00' }),
    __metadata("design:type", String)
], ClinicSchedule.prototype, "closeTime", void 0);
__decorate([
    Column({ default: '12:00' }),
    __metadata("design:type", String)
], ClinicSchedule.prototype, "lunchStart", void 0);
__decorate([
    Column({ default: '13:30' }),
    __metadata("design:type", String)
], ClinicSchedule.prototype, "lunchEnd", void 0);
__decorate([
    Column({ default: '0' }),
    __metadata("design:type", String)
], ClinicSchedule.prototype, "closedWeekdays", void 0);
ClinicSchedule = __decorate([
    Entity()
], ClinicSchedule);
export { ClinicSchedule };
let ClosedDate = class ClosedDate {
    id;
    date;
    fullDay;
    startTime;
    endTime;
    reason;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], ClosedDate.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], ClosedDate.prototype, "date", void 0);
__decorate([
    Column({ default: true }),
    __metadata("design:type", Boolean)
], ClosedDate.prototype, "fullDay", void 0);
__decorate([
    Column({ nullable: true }),
    __metadata("design:type", String)
], ClosedDate.prototype, "startTime", void 0);
__decorate([
    Column({ nullable: true }),
    __metadata("design:type", String)
], ClosedDate.prototype, "endTime", void 0);
__decorate([
    Column({ default: 'No disponible' }),
    __metadata("design:type", String)
], ClosedDate.prototype, "reason", void 0);
ClosedDate = __decorate([
    Entity()
], ClosedDate);
export { ClosedDate };
//# sourceMappingURL=entities.js.map