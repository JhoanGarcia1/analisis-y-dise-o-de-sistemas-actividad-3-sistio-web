/** Recordatorio de salud (HU 06 / RQF 07). */
export interface ReminderInput {
  /** Fecha en formato YYYY-MM-DD. */
  date: string;
  /** Hora en formato HH:mm. */
  time: string;
  title: string;
}

export interface Reminder extends ReminderInput {
  id: string;
  ownerId: string;
  createdAt: string;
}
