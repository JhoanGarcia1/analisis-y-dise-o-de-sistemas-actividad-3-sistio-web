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
    const errors = Pet.validate(input);
    if (Object.keys(errors).length > 0) throw new PetValidationError(errors);
    const props: PetProps = {
      id: createId(),
      ownerId,
      name: input.name.trim(),
      species: input.species.trim(),
      age: input.age.trim(),
      breed: input.breed.trim(),
      clinicalHistory: input.clinicalHistory.trim(),
      createdAt: new Date().toISOString(),
    };
    return new Pet(this.#repository.save(props));
  }
}
