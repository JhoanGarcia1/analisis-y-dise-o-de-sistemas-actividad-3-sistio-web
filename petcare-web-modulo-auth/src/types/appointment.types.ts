/** Cita veterinaria (RQF 08). */
export interface AppointmentInput {
  vetId: string;
  /** Fecha en formato YYYY-MM-DD. */
  date: string;
  /** Hora en formato HH:mm. */
  time: string;
  reason: string;
}

export interface Appointment extends AppointmentInput {
  id: string;
  ownerId: string;
  createdAt: string;
}
