import type { IAuthService } from '../types';
import { useAuthService } from './useAuthService';
import { useCurrentUser, type CurrentUserState } from './useCurrentUser';

export interface UseAuthResult extends CurrentUserState {
  service: IAuthService;
}

/** Fachada del módulo de autenticación para la capa de página (App.tsx). */
export function useAuth(): UseAuthResult {
  const service = useAuthService();
  const session = useCurrentUser();
  return { ...session, service };
}
