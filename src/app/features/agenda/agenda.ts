import {
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';

import { AgendaService } from '../../core/services/reserva/agenda.service';
import { AgendaSesionResponse } from '../../core/models/agenda-sesion-response.model';
import { AgendaReservaResponse } from '../../core/models/agenda-reserva-response.model';

@Component({
  selector: 'app-agenda',
  standalone: true,
  templateUrl: './agenda.html',
  styleUrl: './agenda.scss',
})
export class Agenda implements OnInit {
  private readonly agendaService = inject(AgendaService);

  // =========================
  // FECHA
  // =========================

  fechaSeleccionada = signal('');

  // =========================
  // AGENDA
  // =========================

  sesiones = signal<AgendaSesionResponse[]>([]);

  sesionSeleccionada =
    signal<AgendaSesionResponse | null>(null);

  // =========================
  // ESTADO
  // =========================

  cargando = signal(false);

  error = signal('');

  // =========================
  // ESTADÍSTICAS
  // =========================

  totalSesiones = computed(
    () => this.sesiones().length,
  );

  plazasTotales = computed(
    () =>
      this.sesiones().reduce(
        (total, sesion) =>
          total + sesion.plazasTotales,
        0,
      ),
  );

  plazasOcupadas = computed(
    () =>
      this.sesiones().reduce(
        (total, sesion) =>
          total + sesion.plazasOcupadas,
        0,
      ),
  );

  plazasDisponibles = computed(
    () =>
      this.sesiones().reduce(
        (total, sesion) =>
          total + sesion.plazasDisponibles,
        0,
      ),
  );

  sesionesConReservas = computed(
    () =>
      this.sesiones().filter(
        (sesion) =>
          sesion.plazasOcupadas > 0,
      ).length,
  );

  // =========================
  // INIT
  // =========================

  ngOnInit(): void {
    const hoy = new Date();

    this.fechaSeleccionada.set(
      this.formatearFechaInput(hoy),
    );

    this.cargarAgenda();
  }

  // =========================
  // CARGAR AGENDA
  // =========================

  cargarAgenda(): void {
    const fecha = this.fechaSeleccionada();

    if (!fecha) {
      return;
    }

    this.cargando.set(true);

    this.error.set('');

    this.sesionSeleccionada.set(null);

    this.agendaService
      .obtenerAgenda(fecha)
      .subscribe({
        next: (sesiones) => {
          this.sesiones.set(sesiones);

          this.cargando.set(false);
        },

        error: (error) => {
          console.error(
            'ERROR AGENDA:',
            error,
          );

          this.sesiones.set([]);

          this.error.set(
            'No se ha podido cargar la agenda.',
          );

          this.cargando.set(false);
        },
      });
  }

  // =========================
  // CAMBIAR FECHA
  // =========================

  cambiarFecha(
    event: Event,
  ): void {
    const input =
      event.target as HTMLInputElement;

    this.fechaSeleccionada.set(
      input.value,
    );

    this.cargarAgenda();
  }

  // =========================
  // DÍA ANTERIOR
  // =========================

  diaAnterior(): void {
    const fecha =
      this.crearFechaDesdeInput(
        this.fechaSeleccionada(),
      );

    fecha.setDate(
      fecha.getDate() - 1,
    );

    this.fechaSeleccionada.set(
      this.formatearFechaInput(fecha),
    );

    this.cargarAgenda();
  }

  // =========================
  // DÍA SIGUIENTE
  // =========================

  diaSiguiente(): void {
    const fecha =
      this.crearFechaDesdeInput(
        this.fechaSeleccionada(),
      );

    fecha.setDate(
      fecha.getDate() + 1,
    );

    this.fechaSeleccionada.set(
      this.formatearFechaInput(fecha),
    );

    this.cargarAgenda();
  }

  // =========================
  // HOY
  // =========================

  irAHoy(): void {
    const hoy = new Date();

    this.fechaSeleccionada.set(
      this.formatearFechaInput(hoy),
    );

    this.cargarAgenda();
  }

  // =========================
  // DETALLE
  // =========================

  abrirSesion(
    sesion: AgendaSesionResponse,
  ): void {
    this.error.set('');

    this.sesionSeleccionada.set(
      sesion,
    );
  }

  cerrarSesion(): void {
    this.sesionSeleccionada.set(
      null,
    );
  }

  // =========================
  // HELPERS
  // =========================

  formatearFechaInput(
    fecha: Date,
  ): string {
    const year =
      fecha.getFullYear();

    const month = String(
      fecha.getMonth() + 1,
    ).padStart(2, '0');

    const day = String(
      fecha.getDate(),
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  crearFechaDesdeInput(
    fecha: string,
  ): Date {
    const [
      year,
      month,
      day,
    ] = fecha
      .split('-')
      .map(Number);

    return new Date(
      year,
      month - 1,
      day,
    );
  }

  formatearFecha(
    fecha: string,
  ): string {
    const fechaLocal =
      this.crearFechaDesdeInput(
        fecha,
      );

    return new Intl.DateTimeFormat(
      'es-ES',
      {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      },
    ).format(fechaLocal);
  }

  formatearHora(
    hora: string,
  ): string {
    return hora.substring(
      0,
      5,
    );
  }

  obtenerNombreCliente(
    reserva: AgendaReservaResponse,
  ): string {
    return `${reserva.nombreUsuario} ${reserva.apellidosUsuario}`;
  }

  obtenerPorcentajeOcupacion(
    sesion: AgendaSesionResponse,
  ): number {
    if (sesion.plazasTotales === 0) {
      return 0;
    }

    return (
      sesion.plazasOcupadas /
      sesion.plazasTotales
    ) * 100;
  }

  estaCompleta(
    sesion: AgendaSesionResponse,
  ): boolean {
    return (
      sesion.plazasDisponibles === 0
    );
  }
}
