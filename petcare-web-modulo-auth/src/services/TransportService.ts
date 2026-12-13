import { createId, LocalStorageRepository } from './LocalStorageRepository';

export interface TransportRequest {
  id: string;
  ownerId: string;
  optionId: string;
  /** El propietario pidió alquilar o usar guacal para el viaje. */
  withCrate?: boolean;
  createdAt: string;
}

/** Solicitudes de transporte (HU 04 / RQF 04). */
export class TransportService {
  readonly #repository: LocalStorageRepository<TransportRequest>;

  constructor(repository: LocalStorageRepository<TransportRequest> = new LocalStorageRepository<TransportRequest>('transport-requests')) {
    this.#repository = repository;
  }

  requestedOptionIds(ownerId: string): string[] {
    return this.#listByOwner(ownerId).map((r) => r.optionId);
  }

  crateOptionIds(ownerId: string): string[] {
    return this.#listByOwner(ownerId)
      .filter((r) => r.withCrate)
      .map((r) => r.optionId);
  }

  async request(ownerId: string, optionId: string, withCrate = false): Promise<TransportRequest> {
    return this.#repository.save({ id: createId(), ownerId, optionId, withCrate, createdAt: new Date().toISOString() });
  }

  async cancel(ownerId: string, optionId: string): Promise<void> {
    this.#listByOwner(ownerId)
      .filter((r) => r.optionId === optionId)
      .forEach((r) => this.#repository.remove(r.id));
  }

  #listByOwner(ownerId: string): TransportRequest[] {
    return this.#repository.list().filter((r) => r.ownerId === ownerId);
  }
}
