import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ReservaService } from '../../core/services/reserva/reserva';
import { DisponibilidadResponse } from '../../core/models/disponibilidad-response.model';
import { ReservaResponse } from '../../core/models/reserva-response.model';

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './reservas.html',
  styleUrl: './reservas.scss',
})
export class Reservas implements OnInit {
  private readonly reservaService = inject(ReservaService);

  fechaSeleccionada = '';

  mesActual = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  diasCalendario: (number | null)[] = [];

  disponibilidad = signal<DisponibilidadResponse[]>([]);

  misReservas = signal<ReservaResponse[]>([]);

  horaReservando = signal<string | null>(null);

  mensajeReserva = signal('');

  ngOnInit(): void {
    this.generarCalendario();
    const hoy = new Date();
    this.fechaSeleccionada = this.formatearFecha(hoy);
    this.cargarDisponibilidad();
    this.cargarMisReservas();
  }

  generarCalendario(): void {
    const primerDia = new Date(this.mesActual.getFullYear(), this.mesActual.getMonth(), 1);
    const ultimoDia = new Date(this.mesActual.getFullYear(), this.mesActual.getMonth() + 1, 0);

    let primerDiaSemana = primerDia.getDay();
    primerDiaSemana = primerDiaSemana === 0 ? 6 : primerDiaSemana - 1;

    this.diasCalendario = [];

    for (let i = 0; i < primerDiaSemana; i++) {
      this.diasCalendario.push(null);
    }

    for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
      this.diasCalendario.push(dia);
    }
  }

  mesAnterior(): void {
    if (!this.puedeIrMesAnterior()) {
      return;
    }

    this.mesActual = new Date(
      this.mesActual.getFullYear(),
      this.mesActual.getMonth() - 1,
      1
    );

    this.generarCalendario();
  }

  mesSiguiente(): void {
    this.mesActual = new Date(this.mesActual.getFullYear(), this.mesActual.getMonth() + 1, 1);
    this.generarCalendario();
  }

  seleccionarDia(dia: number): void {
    const fecha = new Date(this.mesActual.getFullYear(), this.mesActual.getMonth(), dia);

    if (this.esDiaBloqueado(dia)) {
      return;
    }

    this.fechaSeleccionada = this.formatearFecha(fecha);
    this.mensajeReserva.set('');

    this.cargarDisponibilidad();
  }

  cargarDisponibilidad(): void {
    this.reservaService.obtenerDisponibilidad(this.fechaSeleccionada).subscribe({
      next: (disponibilidad) => {
        this.disponibilidad.set(disponibilidad);
        // No hace falta nada más: al hacer .set(), Angular repinta solo.
      },
      error: (error) => {
        console.error('ERROR DISPONIBILIDAD:', error);
        this.disponibilidad.set([]);
      },
    });
  }

  reservar(horaInicio: string): void {
    if (this.horaReservando() !== null) {
      return;
    }

    this.horaReservando.set(horaInicio);
    this.mensajeReserva.set('');

    this.reservaService
      .crearReserva(this.fechaSeleccionada, horaInicio)
      .pipe(
        finalize(() => {
          this.horaReservando.set(null);
        }),
      )
      .subscribe({
        next: (reserva) => {
          this.mensajeReserva.set('Reserva realizada correctamente.');
          this.cargarMisReservas();
          this.cargarDisponibilidad();
        },
        error: (error) => {
          this.mensajeReserva.set(
            error?.error?.mensaje ??
              error?.error?.message ??
              'No se ha podido realizar la reserva.',
          );
          this.cargarDisponibilidad();
        },
      });
  }

  esDiaBloqueado(dia: number): boolean {
    const fecha = new Date(this.mesActual.getFullYear(), this.mesActual.getMonth(), dia);
    return this.esDiaNoDisponible(fecha) || this.esDiaPasado(dia);
  }

  esDiaNoDisponible(fecha: Date): boolean {
    const diaSemana = fecha.getDay();
    return diaSemana === 0 || diaSemana === 6;
  }

  esDiaSeleccionado(dia: number): boolean {
    const fecha = new Date(this.mesActual.getFullYear(), this.mesActual.getMonth(), dia);
    return this.formatearFecha(fecha) === this.fechaSeleccionada;
  }

  esDiaPasado(dia: number): boolean {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const fecha = new Date(this.mesActual.getFullYear(), this.mesActual.getMonth(), dia);
    fecha.setHours(0, 0, 0, 0);

    return fecha < hoy;
  }

  // Antes: comparaba this.horaReservando === horaInicio
  esHoraReservando(horaInicio: string): boolean {
    return this.horaReservando() === horaInicio;
  }

  obtenerNombreMes(): string {
    return this.mesActual.toLocaleDateString('es-ES', {
      month: 'long',
    });
  }

  formatearFecha(fecha: Date): string {
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  cargarMisReservas(): void {
    this.reservaService.listarMisReservas().subscribe({
      next: (reservas) => {
        this.misReservas.set(reservas);
      },
      error: (error) => {
        console.error('ERROR MIS RESERVAS:', error);
        this.misReservas.set([]);
      },
    });
  }

  obtenerReserva(horaInicio: string): ReservaResponse | undefined {
    return this.misReservas().find(
      (reserva) =>
        reserva.fecha === this.fechaSeleccionada &&
        reserva.horaInicio.substring(0, 5) === horaInicio.substring(0, 5) &&
        reserva.estado === 'ACTIVA',
    );
  }

  cancelarReserva(horaInicio: string): void {
    if (this.horaReservando() !== null) {
      return;
    }

    const reserva = this.obtenerReserva(horaInicio);

    if (!reserva) {
      return;
    }

    this.horaReservando.set(horaInicio);
    this.mensajeReserva.set('');

    this.reservaService
      .cancelarReserva(reserva.id)
      .pipe(
        finalize(() => {
          this.horaReservando.set(null);
        }),
      )
      .subscribe({
        next: () => {
          this.mensajeReserva.set('Reserva cancelada correctamente.');

          this.cargarMisReservas();
          this.cargarDisponibilidad();
        },
        error: (error) => {
          console.error('ERROR CANCELANDO RESERVA:', error);

          this.mensajeReserva.set(
            error?.error?.mensaje ??
              error?.error?.message ??
              'No se ha podido cancelar la reserva.',
          );

          this.cargarMisReservas();
          this.cargarDisponibilidad();
        },
      });
  }

  tieneReserva(horaInicio: string): boolean {
    return this.misReservas().some(
      (reserva) =>
        reserva.fecha === this.fechaSeleccionada &&
        reserva.horaInicio.substring(0, 5) === horaInicio.substring(0, 5) &&
        reserva.estado === 'ACTIVA',
    );
  }

  puedeIrMesAnterior(): boolean {
    const hoy = new Date();

    return (
      this.mesActual.getFullYear() > hoy.getFullYear() ||
      (
        this.mesActual.getFullYear() === hoy.getFullYear() &&
        this.mesActual.getMonth() > hoy.getMonth()
      )
    );
  }
}
