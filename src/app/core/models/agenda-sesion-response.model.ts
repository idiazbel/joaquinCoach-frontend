import { AgendaReservaResponse } from './agenda-reserva-response.model';

export interface AgendaSesionResponse {
  horaInicio: string;
  horaFin: string;
  plazasTotales: number;
  plazasOcupadas: number;
  plazasDisponibles: number;
  reservas: AgendaReservaResponse[];
}
