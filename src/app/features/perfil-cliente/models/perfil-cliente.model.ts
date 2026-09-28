export interface PerfilCliente {
  id: number;
  usuarioId: number;

  nombre: string;
  apellidos: string;
  email: string;
  telefono: string | null;

  fechaNacimiento: string | null;
  objetivo: string | null;
  nivel: string | null;
  experiencia: string | null;

  limitaciones: string | null;
  observaciones: string | null;

  estado: string;
  fechaActualizacion: string;
}
export interface ActualizarMiPerfilCliente {
  fechaNacimiento: string | null;
  objetivo: string | null;
  nivel: string | null;
  experiencia: string | null;
}

export interface ActualizarPerfilClienteAdmin {
  fechaNacimiento: string | null;
  objetivo: string | null;
  nivel: string | null;
  experiencia: string | null;
  limitaciones: string | null;
  observaciones: string | null;
  estado: string;
}
