import { createId, LocalStorageRepository } from './LocalStorageRepository';

export interface TransportRequest {
  id: string;
  ownerId: string;
  optionId: string;
  createdAt: string;
}

/** Solicitudes de transporte (HU 04 / RQF 04). */
export class TransportService {
  readonly #repository: LocalStorageRepository<TransportRequest>;

  constructor(repository: LocalStorageRepository<TransportRequest> = new LocalStorageRepository<TransportRequest>('transport-requests')) {
    this.#repository = repository;
  }

  requestedOptionIds(ownerId: string): string[] {
    return this.#repository
      .list()
      .filter((r) => r.ownerId === ownerId)
      .map((r) => r.optionId);
  }

  async request(ownerId: string, optionId: string): Promise<TransportRequest> {
    return this.#repository.save({ id: createId(), ownerId, optionId, createdAt: new Date().toISOString() });
  }
}
