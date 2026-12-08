var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Get, Post, Put, Patch, Delete, Body, Param, Query, BadRequestException, NotFoundException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DentalService, Appointment, ClinicSchedule, ClosedDate } from './entities.js';
function timeToMinutes(t) {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
}
function minutesToTime(mins) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
let BookingController = class BookingController {
    serviceRepo;
    apptRepo;
    scheduleRepo;
    closedDateRepo;
    constructor(serviceRepo, apptRepo, scheduleRepo, closedDateRepo) {
        this.serviceRepo = serviceRepo;
        this.apptRepo = apptRepo;
        this.scheduleRepo = scheduleRepo;
        this.closedDateRepo = closedDateRepo;
    }
    async onModuleInit() {
        if ((await this.serviceRepo.count()) === 0) {
            await this.serviceRepo.save([
                {
                    name: 'Valoración de Ortodoncia',
                    description: 'Diagnóstico clínico y planificación de tratamiento correctivo.',
                    durationMinutes: 30,
                },
                {
                    name: 'Profilaxis Dental',
                    description: 'Limpieza profunda, eliminación de cálculo y pulido.',
                    durationMinutes: 60,
                },
                {
                    name: 'Blanqueamiento Dental',
                    description: 'Sesión estética integral en consultorio.',
                    durationMinutes: 120,
                },
                {
                    name: 'Consulta General',
                    description: 'Evaluación odontológica integral y diagnóstico preventivo.',
                    durationMinutes: 30,
                },
                {
                    name: 'Endodoncia / Urgencia',
                    description: 'Atención especializada para dolor agudo o tratamiento de conducto.',
                    durationMinutes: 90,
                },
                {
                    name: 'Control Periódico',
                    description: 'Seguimiento de tratamiento en curso y ajustes.',
                    durationMinutes: 30,
                },
            ]);
        }
        if ((await this.scheduleRepo.count()) === 0) {
            await this.scheduleRepo.save({
                openTime: '08:00',
                closeTime: '17:00',
                lunchStart: '12:00',
                lunchEnd: '13:30',
                closedWeekdays: '0',
            });
        }
    }
    getServices() {
        return this.serviceRepo.find({ order: { id: 'ASC' } });
    }
    async createService(body) {
        if (!body.name?.trim())
            throw new BadRequestException('El nombre del tratamiento es obligatorio.');
        const duration = Number(body.durationMinutes) || 30;
        if (duration < 15 || duration > 480) {
            throw new BadRequestException('La duración debe estar entre 15 y 480 minutos.');
        }
        const srv = this.serviceRepo.create({
            name: body.name.trim(),
            description: (body.description || '').trim(),
            durationMinutes: duration,
        });
        return this.serviceRepo.save(srv);
    }
    async deleteService(id) {
        await this.serviceRepo.delete(Number(id));
        return { deleted: true };
    }
    async getScheduleConfig() {
        const schedules = await this.scheduleRepo.find();
        const closedDates = await this.closedDateRepo.find({ order: { date: 'ASC', startTime: 'ASC' } });
        return {
            schedule: schedules[0],
            closedDates,
        };
    }
    async updateSchedule(body) {
        const schedules = await this.scheduleRepo.find();
        const sched = schedules[0];
        sched.openTime = body.openTime || '08:00';
        sched.closeTime = body.closeTime || '17:00';
        sched.lunchStart = body.lunchStart || '12:00';
        sched.lunchEnd = body.lunchEnd || '13:30';
        sched.closedWeekdays = (body.closedWeekdays || []).join(',');
        return this.scheduleRepo.save(sched);
    }
    async addClosedDate(body) {
        if (!body.date)
            throw new BadRequestException('La fecha es requerida.');
        const fullDay = body.fullDay !== false;
        if (!fullDay) {
            if (!body.startTime || !body.endTime) {
                throw new BadRequestException('Debes indicar hora de inicio y hora de fin para el bloqueo parcial.');
            }
            if (timeToMinutes(body.endTime) <= timeToMinutes(body.startTime)) {
                throw new BadRequestException('La hora de fin debe ser posterior a la hora de inicio.');
            }
        }
        const existingFullDay = await this.closedDateRepo.findOne({
            where: { date: body.date, fullDay: true },
        });
        if (existingFullDay) {
            throw new BadRequestException('Esa fecha ya está cerrada por día completo.');
        }
        const entry = this.closedDateRepo.create({
            date: body.date,
            fullDay,
            startTime: fullDay ? '' : body.startTime,
            endTime: fullDay ? '' : body.endTime,
            reason: (body.reason || (fullDay ? 'Día cerrado' : 'Horario bloqueado')).trim(),
        });
        return this.closedDateRepo.save(entry);
    }
    async removeClosedDate(id) {
        await this.closedDateRepo.delete(Number(id));
        return { deleted: true };
    }
    async getAvailableSlots(date, durationQuery) {
        if (!date)
            throw new BadRequestException('La fecha es requerida.');
        const duration = Math.max(30, Number(durationQuery) || 30);
        const blocksForDate = await this.closedDateRepo.find({ where: { date } });
        const fullDayBlock = blocksForDate.find((b) => b.fullDay);
        if (fullDayBlock) {
            return { closed: true, reason: fullDayBlock.reason, slots: [] };
        }
        const schedules = await this.scheduleRepo.find();
        const sched = schedules[0];
        const [y, m, d] = date.split('-').map(Number);
        const weekday = new Date(y, m - 1, d).getDay();
        const closedWeekdays = sched.closedWeekdays
            ? sched.closedWeekdays.split(',').filter(Boolean).map(Number)
            : [];
        if (closedWeekdays.includes(weekday)) {
            return { closed: true, reason: 'La clínica no atiende este día de la semana.', slots: [] };
        }
        const openMin = timeToMinutes(sched.openTime);
        const closeMin = timeToMinutes(sched.closeTime);
        const lunchStartMin = sched.lunchStart ? timeToMinutes(sched.lunchStart) : -1;
        const lunchEndMin = sched.lunchEnd ? timeToMinutes(sched.lunchEnd) : -1;
        const booked = await this.apptRepo.find({ where: { date, status: 'CONFIRMED' } });
        const blockedIntervals = booked.map((a) => {
            const start = timeToMinutes(a.timeSlot);
            return { start, end: start + (a.durationMinutes || 30) };
        });
        for (const partial of blocksForDate.filter((b) => !b.fullDay && b.startTime && b.endTime)) {
            blockedIntervals.push({
                start: timeToMinutes(partial.startTime),
                end: timeToMinutes(partial.endTime),
            });
        }
        const slots = [];
        for (let t = openMin; t + 30 <= closeMin; t += 30) {
            if (lunchStartMin >= 0 && lunchEndMin > lunchStartMin && t >= lunchStartMin && t < lunchEndMin) {
                continue;
            }
            const candidateStart = t;
            const candidateEnd = t + duration;
            let available = candidateEnd <= closeMin;
            if (available && lunchStartMin >= 0 && lunchEndMin > lunchStartMin) {
                if (candidateStart < lunchEndMin && candidateEnd > lunchStartMin) {
                    available = false;
                }
            }
            if (available) {
                for (const b of blockedIntervals) {
                    if (candidateStart < b.end && candidateEnd > b.start) {
                        available = false;
                        break;
                    }
                }
            }
            slots.push({
                time: minutesToTime(candidateStart),
                endTime: minutesToTime(candidateEnd),
                available,
            });
        }
        return { closed: false, reason: '', slots };
    }
    getAppointments(date) {
        return this.apptRepo.find({
            where: date ? { date } : {},
            order: { date: 'ASC', timeSlot: 'ASC' },
        });
    }
    async createAppointment(body) {
        if (!body.firstName?.trim() || !body.lastName?.trim()) {
            throw new BadRequestException('Nombre y apellido son obligatorios.');
        }
        if (!/^\d{4}-\d{4}$/.test(body.patientPhone || '')) {
            throw new BadRequestException('El teléfono debe tener 8 dígitos con formato 0000-0000.');
        }
        const service = await this.serviceRepo.findOneBy({ id: Number(body.serviceId) });
        if (!service)
            throw new BadRequestException('Debes seleccionar un tipo de cita válido.');
        const duration = service.durationMinutes || 30;
        const newStart = timeToMinutes(body.timeSlot);
        const newEnd = newStart + duration;
        const sameDay = await this.apptRepo.find({ where: { date: body.date, status: 'CONFIRMED' } });
        for (const existing of sameDay) {
            const exStart = timeToMinutes(existing.timeSlot);
            const exEnd = exStart + (existing.durationMinutes || 30);
            if (newStart < exEnd && newEnd > exStart) {
                throw new BadRequestException('El rango horario seleccionado ya se encuentra ocupado.');
            }
        }
        const partialBlocks = await this.closedDateRepo.find({ where: { date: body.date, fullDay: false } });
        for (const b of partialBlocks) {
            if (b.startTime && b.endTime) {
                const bStart = timeToMinutes(b.startTime);
                const bEnd = timeToMinutes(b.endTime);
                if (newStart < bEnd && newEnd > bStart) {
                    throw new BadRequestException('La clínica tiene bloqueado ese rango horario.');
                }
            }
        }
        const appt = this.apptRepo.create({
            firstName: body.firstName.trim(),
            lastName: body.lastName.trim(),
            patientPhone: body.patientPhone,
            hasPreviousVisits: Boolean(body.hasPreviousVisits),
            clinicalHistory: body.hasPreviousVisits ? (body.clinicalHistory || '').trim() : '',
            date: body.date,
            timeSlot: body.timeSlot,
            durationMinutes: duration,
            service,
            status: 'CONFIRMED',
        });
        return this.apptRepo.save(appt);
    }
    async cancelAppointment(id) {
        const appt = await this.apptRepo.findOneBy({ id: Number(id) });
        if (!appt)
            throw new NotFoundException('Cita no encontrada.');
        appt.status = 'CANCELLED';
        return this.apptRepo.save(appt);
    }
    async rescheduleAppointment(id, body) {
        const appt = await this.apptRepo.findOneBy({ id: Number(id) });
        if (!appt)
            throw new NotFoundException('Cita no encontrada.');
        const duration = appt.durationMinutes || 30;
        const newStart = timeToMinutes(body.timeSlot);
        const newEnd = newStart + duration;
        const sameDay = await this.apptRepo.find({ where: { date: body.date, status: 'CONFIRMED' } });
        for (const existing of sameDay) {
            if (existing.id === appt.id)
                continue;
            const exStart = timeToMinutes(existing.timeSlot);
            const exEnd = exStart + (existing.durationMinutes || 30);
            if (newStart < exEnd && newEnd > exStart) {
                throw new BadRequestException('Ese nuevo rango horario ya está ocupado.');
            }
        }
        appt.date = body.date;
        appt.timeSlot = body.timeSlot;
        appt.status = 'CONFIRMED';
        return this.apptRepo.save(appt);
    }
};
__decorate([
    Get('services'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BookingController.prototype, "getServices", null);
__decorate([
    Post('services'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "createService", null);
__decorate([
    Delete('services/:id'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "deleteService", null);
__decorate([
    Get('schedule'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "getScheduleConfig", null);
__decorate([
    Put('schedule'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "updateSchedule", null);
__decorate([
    Post('closed-dates'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "addClosedDate", null);
__decorate([
    Delete('closed-dates/:id'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "removeClosedDate", null);
__decorate([
    Get('slots'),
    __param(0, Query('date')),
    __param(1, Query('duration')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "getAvailableSlots", null);
__decorate([
    Get('appointments'),
    __param(0, Query('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BookingController.prototype, "getAppointments", null);
__decorate([
    Post('appointments'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "createAppointment", null);
__decorate([
    Patch('appointments/:id/cancel'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "cancelAppointment", null);
__decorate([
    Patch('appointments/:id/reschedule'),
    __param(0, Param('id')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BookingController.prototype, "rescheduleAppointment", null);
BookingController = __decorate([
    Controller('api'),
    __param(0, InjectRepository(DentalService)),
    __param(1, InjectRepository(Appointment)),
    __param(2, InjectRepository(ClinicSchedule)),
    __param(3, InjectRepository(ClosedDate)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        Repository,
        Repository])
], BookingController);
export { BookingController };
//# sourceMappingURL=booking.controller.js.map