import { VeterinarySearch, type Appointment, type AppointmentInput, type Veterinary } from '../types';
import { AuthError } from './AuthError';
import { createId, LocalStorageRepository } from './LocalStorageRepository';

/**
 * Reserva y reprogramación de citas veterinarias (RQF 08).
 * Sin backend (RQF 09 pendiente): la cita queda en el navegador y no se notifica a la veterinaria.
 */
export class AppointmentService {
  readonly #repository: LocalStorageRepository<Appointment>;
  readonly #now: () => Date;

  constructor(repository: LocalStorageRepository<Appointment> = new LocalStorageRepository<Appointment>('appointments'), now: () => Date = () => new Date()) {
    this.#repository = repository;
    this.#now = now;
  }

  listByOwner(ownerId: string): Appointment[] {
    return this.#repository
      .list()
      .filter((a) => a.ownerId === ownerId)
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  }

  async book(ownerId: string, input: AppointmentInput, vet: Veterinary | undefined): Promise<Appointment> {
    this.#validate(ownerId, input, vet);
    return this.#repository.save({ ...input, reason: input.reason.trim(), id: createId(), ownerId, createdAt: new Date().toISOString() });
  }

  async reschedule(ownerId: string, id: string, input: AppointmentInput, vet: Veterinary | undefined): Promise<Appointment> {
    const current = this.#findOwned(ownerId, id);
    this.#validate(ownerId, input, vet, id);
    return this.#repository.save({ ...current, ...input, reason: input.reason.trim() });
  }

  cancel(ownerId: string, id: string): void {
    this.#repository.remove(this.#findOwned(ownerId, id).id);
  }

  #findOwned(ownerId: string, id: string): Appointment {
    const found = this.#repository.list().find((a) => a.id === id && a.ownerId === ownerId);
    if (!found) throw new AuthError('validation', 'No encontramos esa cita.');
    return found;
  }

  #validate(ownerId: string, input: AppointmentInput, vet: Veterinary | undefined, ignoreId?: string): void {
    const fail = (message: string) => {
      throw new AuthError('validation', message);
    };
    if (!vet || vet.id !== input.vetId) fail('Selecciona una veterinaria.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) fail('Selecciona la fecha.');
    if (!/^\d{2}:\d{2}$/.test(input.time)) fail('Indica la hora.');
    if (!input.reason.trim()) fail('Describe el motivo de la cita.');
    const when = new Date(`${input.date}T${input.time}`);
    if (when <= this.#now()) fail('Elige una fecha y hora futuras.');
    if (!VeterinarySearch.isOpenAt(vet!, when)) fail('La veterinaria está cerrada en ese horario.');
    const taken = this.listByOwner(ownerId).some((a) => a.id !== ignoreId && a.vetId === input.vetId && a.date === input.date && a.time === input.time);
    if (taken) fail('Ya tienes una cita en esa veterinaria a esa hora.');
  }
}
