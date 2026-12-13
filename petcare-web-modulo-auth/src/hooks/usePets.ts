import { useCallback, useMemo, useState } from 'react';
import { PetService } from '../services';
import type { PetInput } from '../types';

const defaultService = new PetService();

/** Mascotas del propietario actual y registro de nuevas (HU 02). */
export function usePets(ownerId: string | null, service: PetService = defaultService) {
  const [version, setVersion] = useState(0);
  const pets = useMemo(
    () => (ownerId ? service.listByOwner(ownerId) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ownerId, service, version],
  );

  const registerPet = useCallback(
    async (input: PetInput) => {
      if (!ownerId) throw new Error('Inicia sesión para registrar tu mascota.');
      await service.register(ownerId, input);
      setVersion((v) => v + 1);
    },
    [ownerId, service],
  );

  const updatePet = useCallback(
    async (petId: string, input: PetInput) => {
      if (!ownerId) throw new Error('Inicia sesión para actualizar tu mascota.');
      await service.update(ownerId, petId, input);
      setVersion((v) => v + 1);
    },
    [ownerId, service],
  );

  return { pets, registerPet, updatePet };
}
