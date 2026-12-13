import { useCallback, useMemo, useState } from 'react';
import { ReminderService } from '../services';
import type { ReminderInput } from '../types';

const defaultService = new ReminderService();

/** Recordatorios del usuario actual (persisten en el navegador). */
export function useReminders(ownerId: string | null, service: ReminderService = defaultService) {
  const [version, setVersion] = useState(0);
  const reminders = useMemo(
    () => (ownerId ? service.listByOwner(ownerId) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ownerId, service, version],
  );

  const addReminder = useCallback(
    async (input: ReminderInput) => {
      if (!ownerId) throw new Error('Inicia sesión para guardar recordatorios.');
      await service.add(ownerId, input);
      setVersion((v) => v + 1);
    },
    [ownerId, service],
  );

  const updateReminder = useCallback(
    async (id: string, input: ReminderInput) => {
      if (!ownerId) throw new Error('Inicia sesión para editar recordatorios.');
      await service.update(ownerId, id, input);
      setVersion((v) => v + 1);
    },
    [ownerId, service],
  );

  const removeReminder = useCallback(
    (id: string) => {
      if (!ownerId) return;
      service.remove(ownerId, id);
      setVersion((v) => v + 1);
    },
    [ownerId, service],
  );

  return { reminders, addReminder, updateReminder, removeReminder };
}
