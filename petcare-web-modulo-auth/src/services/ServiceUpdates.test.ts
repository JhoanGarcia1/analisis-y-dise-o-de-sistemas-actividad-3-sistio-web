import { LocalStorageRepository, type KeyValueStorage } from './LocalStorageRepository';
import { PetService } from './PetService';
import { ReminderService } from './ReminderService';
import { TransportService } from './TransportService';

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe('Edición y cancelación en servicios locales', () => {
  it('ReminderService edita y elimina solo lo del propietario', async () => {
    const service = new ReminderService(new LocalStorageRepository('reminders', memoryStorage()));
    const saved = await service.add('u1', { date: '2026-01-10', time: '15:00', title: 'Vacuna' });
    await service.update('u1', saved.id, { date: '2026-01-11', time: '08:00', title: ' Purgante ' });
    expect(service.listByOwner('u1')).toMatchObject([{ id: saved.id, date: '2026-01-11', title: 'Purgante' }]);
    expect(() => service.remove('u2', saved.id)).toThrow('No encontramos');
    service.remove('u1', saved.id);
    expect(service.listByOwner('u1')).toEqual([]);
  });

  it('PetService actualiza el perfil con el peso', async () => {
    const service = new PetService(new LocalStorageRepository('pets', memoryStorage()));
    const input = { name: 'Bruno', species: 'Perro', age: '4', breed: 'Labrador', clinicalHistory: '' };
    const pet = await service.register('u1', input);
    await service.update('u1', pet.id, { ...input, weight: '22.5' });
    expect(service.listByOwner('u1')[0]!.summary).toContain('22.5 kg');
    await expect(service.update('u1', pet.id, { ...input, weight: '0' })).rejects.toThrow();
  });

  it('TransportService guarda el guacal y cancela', async () => {
    const service = new TransportService(new LocalStorageRepository('tr', memoryStorage()));
    await service.request('u1', 'tr-van-luis', true);
    expect(service.crateOptionIds('u1')).toEqual(['tr-van-luis']);
    await service.cancel('u1', 'tr-van-luis');
    expect(service.requestedOptionIds('u1')).toEqual([]);
  });
});
