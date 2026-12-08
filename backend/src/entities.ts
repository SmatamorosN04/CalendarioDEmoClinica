import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';

@Entity()
export class DentalService {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ default: '' })
  description: string;

  @Column({ default: 30 })
  durationMinutes: number;
}

@Entity()
export class Appointment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column()
  patientPhone: string;

  @Column({ default: false })
  hasPreviousVisits: boolean;

  @Column({ type: 'text', nullable: true })
  clinicalHistory: string;

  @Column()
  date: string; // YYYY-MM-DD

  @Column()
  timeSlot: string; // HH:mm

  @Column({ default: 30 })
  durationMinutes: number;

  @ManyToOne(() => DentalService, { eager: true, nullable: true, onDelete: 'SET NULL' })
  service: DentalService | null;

  @Column({ default: 'CONFIRMED' })
  status: string; // CONFIRMED | CANCELLED
}

@Entity()
export class ClinicSchedule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: '08:00' })
  openTime: string;

  @Column({ default: '17:00' })
  closeTime: string;

  @Column({ default: '12:00' })
  lunchStart: string;

  @Column({ default: '13:30' })
  lunchEnd: string;

  @Column({ default: '0' })
  closedWeekdays: string;
}

@Entity()
export class ClosedDate {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  date: string; // YYYY-MM-DD

  @Column({ default: true })
  fullDay: boolean;

  @Column({ nullable: true })
  startTime: string; // HH:mm si fullDay es false

  @Column({ nullable: true })
  endTime: string; // HH:mm si fullDay es false

  @Column({ default: 'No disponible' })
  reason: string;
}