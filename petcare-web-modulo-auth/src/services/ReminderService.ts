import type { Reminder, ReminderInput } from '../types';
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
    if (!input.title.trim()) throw new Error('Describe el recordatorio.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) throw new Error('Selecciona un día del calendario.');
    if (!/^\d{2}:\d{2}$/.test(input.time)) throw new Error('Indica la hora.');
    return this.#repository.save({
      ...input,
      title: input.title.trim(),
      id: createId(),
      ownerId,
      createdAt: new Date().toISOString(),
    });
  }

  remove(id: string): void {
    this.#repository.remove(id);
  }
}
