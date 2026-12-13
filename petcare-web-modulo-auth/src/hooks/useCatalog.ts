import { useEffect, useState } from 'react';
import { LocalCatalogApi } from '../services';
import type { FoodProduct, ICatalogApi, TransportOption, Veterinary } from '../types';

export interface CatalogState {
  veterinaries: Veterinary[];
  foods: FoodProduct[];
  transportOptions: TransportOption[];
  isLoading: boolean;
}

const defaultApi = new LocalCatalogApi();

/** Carga el catálogo de servicios desde la fuente inyectada (local hoy, API mañana). */
export function useCatalog(api: ICatalogApi = defaultApi): CatalogState {
  const [state, setState] = useState<CatalogState>({ veterinaries: [], foods: [], transportOptions: [], isLoading: true });

  useEffect(() => {
    let active = true;
    Promise.all([api.getVeterinaries(), api.getFoods(), api.getTransportOptions()]).then(([veterinaries, foods, transportOptions]) => {
      if (active) setState({ veterinaries, foods, transportOptions, isLoading: false });
    });
    return () => {
      active = false;
    };
  }, [api]);

  return state;
}
