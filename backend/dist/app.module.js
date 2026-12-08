var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DentalService, Appointment, ClinicSchedule, ClosedDate } from './entities.js';
import { BookingController } from './booking.controller.js';
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
        imports: [
            TypeOrmModule.forRoot({
                type: 'sqljs',
                location: 'clinica_demo.db',
                autoSave: true,
                entities: [DentalService, Appointment, ClinicSchedule, ClosedDate],
                synchronize: true,
            }),
            TypeOrmModule.forFeature([DentalService, Appointment, ClinicSchedule, ClosedDate]),
        ],
        controllers: [BookingController],
    })
], AppModule);
export { AppModule };
//# sourceMappingURL=app.module.js.map