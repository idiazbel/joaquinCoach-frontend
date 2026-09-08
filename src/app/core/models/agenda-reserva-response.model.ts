export interface AgendaReservaResponse {
  reservaId: number;
  usuarioId: number;
  nombreUsuario: string;
  apellidosUsuario: string;
  emailUsuario: string;
  telefonoUsuario: string | null;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: string;
}
