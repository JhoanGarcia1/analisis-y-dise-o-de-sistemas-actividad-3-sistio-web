# Módulo 2 · Gestión de servicios de la mascota

## Trazabilidad

| Requisito / HU | Implementación | Evidencia de prueba |
|---|---|---|
| RQF 02 Registro y gestión del perfil (con peso) | `PetsView` (`/mascotas`), `PetForm`, `PetService.update` | `PetsView.test.tsx`, `ServiceUpdates.test.ts` |
| RQF 04 Transporte con opción explícita de guacal | `TransportCard`, `TransportService.request/cancel` | `TransportCard.test.tsx`, `ServiceUpdates.test.ts` |
| RQF 05 Consultas ordenadas de menor a mayor precio | `VeterinaryFilters`, `VeterinarySearch.filter` | `VeterinarySearch.test.ts` |
| RQF 07 / HU 06 Programar, editar, ver y eliminar recordatorios | `RemindersView`, `ReminderService.update/remove` | `RemindersView.test.tsx`, `ServiceUpdates.test.ts` |
| RQF 08 Solicitud y reserva de citas | `AppointmentsView` (`/citas`), `AppointmentService` | `AppointmentsView.test.tsx`, `AppointmentService.test.ts` |

## Pendiente

- RQF 09: las reservas se guardan en `localStorage`; falta procesarlas con las APIs del backend FastAPI. La veterinaria no recibe ninguna notificación.
