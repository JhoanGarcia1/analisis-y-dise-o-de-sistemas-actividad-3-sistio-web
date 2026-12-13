import { useCallback, useMemo, useState } from 'react';
import { AppointmentService } from '../services';
import type { AppointmentInput, Veterinary } from '../types';

const defaultService = new AppointmentService();

/** Citas veterinarias del usuario actual (RQF 08). */
export function useAppointments(ownerId: string | null, veterinaries: Veterinary[], service: AppointmentService = defaultService) {
  const [version, setVersion] = useState(0);
  const appointments = useMemo(
    () => (ownerId ? service.listByOwner(ownerId) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ownerId, service, version],
  );

  const bookAppointment = useCallback(
    async (input: AppointmentInput) => {
      if (!ownerId) throw new Error('Inicia sesión para reservar una cita.');
      await service.book(ownerId, input, veterinaries.find((v) => v.id === input.vetId));
      setVersion((v) => v + 1);
    },
    [ownerId, service, veterinaries],
  );

  const rescheduleAppointment = useCallback(
    async (id: string, input: AppointmentInput) => {
      if (!ownerId) throw new Error('Inicia sesión para editar tu cita.');
      await service.reschedule(ownerId, id, input, veterinaries.find((v) => v.id === input.vetId));
      setVersion((v) => v + 1);
    },
    [ownerId, service, veterinaries],
  );

  const cancelAppointment = useCallback(
    (id: string) => {
      if (!ownerId) return;
      service.cancel(ownerId, id);
      setVersion((v) => v + 1);
    },
    [ownerId, service],
  );

  return { appointments, bookAppointment, rescheduleAppointment, cancelAppointment };
}
