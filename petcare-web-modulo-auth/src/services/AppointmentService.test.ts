import { AppointmentService } from './AppointmentService';
import { VETERINARIES } from './catalogData';
import { LocalStorageRepository, type KeyValueStorage } from './LocalStorageRepository';

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

const vet = VETERINARIES[0]!;
const input = { vetId: vet.id, date: '2026-01-05', time: '10:00', reason: 'Control' };
const createService = () => new AppointmentService(new LocalStorageRepository('appointments', memoryStorage()), () => new Date(2026, 0, 1));

describe('AppointmentService', () => {
  it('reserva, reprograma y cancela', async () => {
    const service = createService();
    const booked = await service.book('u1', input, vet);
    await service.reschedule('u1', booked.id, { ...input, time: '11:00' }, vet);
    expect(service.listByOwner('u1').map((a) => a.time)).toEqual(['11:00']);
    service.cancel('u1', booked.id);
    expect(service.listByOwner('u1')).toEqual([]);
  });

  it('rechaza horarios cerrados, fechas pasadas y duplicados', async () => {
    const service = createService();
    await expect(service.book('u1', { ...input, time: '22:00' }, vet)).rejects.toThrow('cerrada');
    await expect(service.book('u1', { ...input, date: '2025-12-29' }, vet)).rejects.toThrow('futuras');
    await service.book('u1', input, vet);
    await expect(service.book('u1', input, vet)).rejects.toThrow('Ya tienes');
  });

  it('no permite modificar citas de otro usuario', async () => {
    const service = createService();
    const booked = await service.book('u1', input, vet);
    expect(() => service.cancel('u2', booked.id)).toThrow('No encontramos');
  });
});
