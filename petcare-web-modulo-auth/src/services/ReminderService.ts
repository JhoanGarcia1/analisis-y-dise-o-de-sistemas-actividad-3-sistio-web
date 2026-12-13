import type { Reminder, ReminderInput } from '../types';
import { AuthError } from './AuthError';
import { createId, LocalStorageRepository } from './LocalStorageRepository';

/** Recordatorios de vacunas, desparasitación y citas (HU 06 / RQF 07). */
export class ReminderService {
  readonly #repository: LocalStorageRepository<Reminder>;

  constructor(repository: LocalStorageRepository<Reminder> = new LocalStorageRepository<Reminder>('reminders')) {
    this.#repository = repository;
  }

  listByOwner(ownerId: string): Reminder[] {
    return this.#repository
      .list()
      .filter((r) => r.ownerId === ownerId)
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  }

  async add(ownerId: string, input: ReminderInput): Promise<Reminder> {
    this.#validate(input);
    return this.#repository.save({
      ...input,
      title: input.title.trim(),
      id: createId(),
      ownerId,
      createdAt: new Date().toISOString(),
    });
  }

  async update(ownerId: string, id: string, input: ReminderInput): Promise<Reminder> {
    this.#validate(input);
    const current = this.#findOwned(ownerId, id);
    return this.#repository.save({ ...current, date: input.date, time: input.time, title: input.title.trim() });
  }

  remove(ownerId: string, id: string): void {
    this.#repository.remove(this.#findOwned(ownerId, id).id);
  }

  #findOwned(ownerId: string, id: string): Reminder {
    const found = this.#repository.list().find((r) => r.id === id && r.ownerId === ownerId);
    if (!found) throw new AuthError('validation', 'No encontramos ese recordatorio.');
    return found;
  }

  #validate(input: ReminderInput): void {
    if (!input.title.trim()) throw new AuthError('validation', 'Describe el recordatorio.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) throw new AuthError('validation', 'Selecciona un día del calendario.');
    if (!/^\d{2}:\d{2}$/.test(input.time)) throw new AuthError('validation', 'Indica la hora.');
  }
}
