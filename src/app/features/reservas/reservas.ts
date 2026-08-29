import { Component, OnInit, inject } from '@angular/core';
import { finalize } from 'rxjs';

import { ReservaService } from '../../core/services/reserva/reserva';
import { DisponibilidadResponse } from '../../core/models/disponibilidad-response.model';

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [],
  templateUrl: './reservas.html',
  styleUrl: './reservas.scss',
})
export class Reservas implements OnInit {
  private readonly reservaService = inject(ReservaService);

  fechaSeleccionada = '';

  mesActual = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  diasCalendario: (number | null)[] = [];

  disponibilidad: DisponibilidadResponse[] = [];

  horaReservando: string | null = null;

  mensajeReserva = '';

  ngOnInit(): void {

    console.log('COMPONENTE RESERVAS CARGADO');

    this.generarCalendario();

    const hoy = new Date();

    this.fechaSeleccionada = this.formatearFecha(hoy);

    this.cargarDisponibilidad();
  }

  generarCalendario(): void {
    const primerDia = new Date(this.mesActual.getFullYear(), this.mesActual.getMonth(), 1);

    const ultimoDia = new Date(this.mesActual.getFullYear(), this.mesActual.getMonth() + 1, 0);

    let primerDiaSemana = primerDia.getDay();

    // JavaScript:
    // domingo = 0
    //
    // Nosotros:
    // lunes = 0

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
    this.mesActual = new Date(this.mesActual.getFullYear(), this.mesActual.getMonth() - 1, 1);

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

    this.mensajeReserva = '';

    this.cargarDisponibilidad();
  }

  cargarDisponibilidad(): void {
    this.reservaService.obtenerDisponibilidad(this.fechaSeleccionada).subscribe({
      next: (disponibilidad) => {
        console.log('DISPONIBILIDAD:', disponibilidad);

        this.disponibilidad = disponibilidad;
      },

      error: (error) => {
        console.error('ERROR DISPONIBILIDAD:', error);

        this.disponibilidad = [];
      },
    });
  }

  reservar(horaInicio: string): void {
    // Evitamos pulsar varias reservas simultáneamente.

    if (this.horaReservando !== null) {
      return;
    }

    console.log('INICIANDO RESERVA:', horaInicio);

    this.horaReservando = horaInicio;

    this.mensajeReserva = '';

    this.reservaService
      .crearReserva(this.fechaSeleccionada, horaInicio)
      .pipe(
        finalize(() => {
          console.log('FINALIZANDO RESERVA:', horaInicio);
          console.log('ANTES DE NULL:', this.horaReservando);

          this.horaReservando = null;

          console.log('DESPUÉS DE NULL:', this.horaReservando);
        }),
      )
      .subscribe({
        next: (reserva) => {
          console.log('RESERVA CREADA:', reserva);

          this.mensajeReserva = 'Reserva realizada correctamente.';

          this.cargarDisponibilidad();
        },

        error: (error) => {
          console.error('ERROR CREANDO RESERVA:', error);

          this.mensajeReserva =
            error?.error?.mensaje ??
            error?.error?.message ??
            'No se ha podido realizar la reserva.';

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

    // Sábado y domingo no disponibles.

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

  esHoraReservando(horaInicio: string): boolean {
    return this.horaReservando === horaInicio;
  }

  obtenerNombreMes(): string {
    return this.mesActual.toLocaleDateString('es-ES', {
      month: 'long',
      year: 'numeric',
    });
  }

  formatearFecha(fecha: Date): string {
    const year = fecha.getFullYear();

    const month = String(fecha.getMonth() + 1).padStart(2, '0');

    const day = String(fecha.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }
}
