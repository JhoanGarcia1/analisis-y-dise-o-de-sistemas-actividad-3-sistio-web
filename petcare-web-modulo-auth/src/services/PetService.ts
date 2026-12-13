import { Pet, type PetInput, type PetProps } from '../types';
import { createId, LocalStorageRepository } from './LocalStorageRepository';

export class PetValidationError extends Error {
  readonly errors: ReturnType<typeof Pet.validate>;

  constructor(errors: ReturnType<typeof Pet.validate>) {
    super('Datos de la mascota inválidos');
    this.name = 'PetValidationError';
    this.errors = errors;
  }
}

/** Registro de mascotas por propietario (HU 02). */
export class PetService {
  readonly #repository: LocalStorageRepository<PetProps>;

  constructor(repository: LocalStorageRepository<PetProps> = new LocalStorageRepository<PetProps>('pets')) {
    this.#repository = repository;
  }

  listByOwner(ownerId: string): Pet[] {
    return this.#repository
      .list()
      .filter((p) => p.ownerId === ownerId)
      .map((p) => new Pet(p));
  }

  async register(ownerId: string, input: PetInput): Promise<Pet> {
    const data = this.#normalize(input);
    const props: PetProps = { ...data, id: createId(), ownerId, createdAt: new Date().toISOString() };
    return new Pet(this.#repository.save(props));
  }

  async update(ownerId: string, petId: string, input: PetInput): Promise<Pet> {
    const data = this.#normalize(input);
    const current = this.#repository.list().find((p) => p.id === petId && p.ownerId === ownerId);
    if (!current) throw new Error('No encontramos esa mascota.');
    return new Pet(this.#repository.save({ ...current, ...data }));
  }

  /** Valida y limpia los datos del formulario. */
  #normalize(input: PetInput): PetInput {
    const errors = Pet.validate(input);
    if (Object.keys(errors).length > 0) throw new PetValidationError(errors);
    return {
      name: input.name.trim(),
      species: input.species.trim(),
      age: input.age.trim(),
      breed: input.breed.trim(),
      clinicalHistory: input.clinicalHistory.trim(),
      weight: input.weight?.trim() ?? '',
    };
  }
}
