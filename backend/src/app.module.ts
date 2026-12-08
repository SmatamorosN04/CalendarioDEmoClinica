import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DentalService, Appointment, ClinicSchedule, ClosedDate } from './entities.js';
import { BookingController } from './booking.controller.js';

@Module({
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
export class AppModule {}