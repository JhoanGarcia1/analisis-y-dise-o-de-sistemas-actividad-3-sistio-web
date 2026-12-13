import { useCallback, useMemo, useState } from 'react';
import { TransportService } from '../services';

/** Solicitudes de transporte del usuario actual. */
export function useTransport(ownerId: string | null, service: TransportService = defaultService) {
  const [version, setVersion] = useState(0);
  const requestedIds = useMemo(
    () => (ownerId ? service.requestedOptionIds(ownerId) : []),
    // version fuerza la relectura después de solicitar
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ownerId, service, version],
  );

  const request = useCallback(
    async (optionId: string) => {
      if (!ownerId) return;
      await service.request(ownerId, optionId);
      setVersion((v) => v + 1);
    },
    [ownerId, service],
  );

  return { requestedIds, request };
}

const defaultService = new TransportService();
