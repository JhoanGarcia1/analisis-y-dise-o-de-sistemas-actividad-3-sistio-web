/** Almacenamiento mínimo requerido (permite inyectar un doble en las pruebas). */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

/**
 * Repositorio genérico sobre localStorage (persistencia del MVP sin backend).
 * Al conectar FastAPI, se reemplaza por un repositorio HTTP con la misma interfaz.
 */
export class LocalStorageRepository<T extends { id: string }> {
  readonly #key: string;
  readonly #storage: KeyValueStorage;

  constructor(key: string, storage: KeyValueStorage = globalThis.localStorage) {
    this.#key = `petcare:${key}`;
    this.#storage = storage;
  }

  list(): T[] {
    try {
      const raw = this.#storage.getItem(this.#key);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }

  save(item: T): T {
    const items = this.list().filter((existing) => existing.id !== item.id);
    items.push(item);
    this.#storage.setItem(this.#key, JSON.stringify(items));
    return item;
  }

  remove(id: string): void {
    this.#storage.setItem(this.#key, JSON.stringify(this.list().filter((item) => item.id !== id)));
  }
}

/** Identificadores únicos para registros locales. */
export function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
