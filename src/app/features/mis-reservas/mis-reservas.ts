import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { ReservaService } from '../../core/services/reserva/reserva';
import { ReservaResponse } from '../../core/models/reserva-response.model';

@Component({
  selector: 'app-mis-reservas',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './mis-reservas.html',
  styleUrl: './mis-reservas.scss',
})
export class MisReservas implements OnInit {
  private readonly reservaService = inject(ReservaService);

  reservas = signal<ReservaResponse[]>([]);

  reservaCancelando = signal<number | null>(null);

  mensaje = signal('');

  ngOnInit(): void {
    this.cargarReservas();
  }

  cargarReservas(): void {
    this.reservaService.listarMisReservas().subscribe({
      next: (reservas) => {
        this.reservas.set(reservas.filter((reserva) => reserva.estado === 'ACTIVA'));
      },
      error: (error) => {
        console.error('ERROR MIS RESERVAS:', error);
        this.mensaje.set('No se han podido cargar tus reservas.');
        this.reservas.set([]);
      },
    });
  }

  cancelarReserva(reserva: ReservaResponse): void {
    if (this.reservaCancelando() !== null) {
      return;
    }

    this.reservaCancelando.set(reserva.id);
    this.mensaje.set('');

    this.reservaService
      .cancelarReserva(reserva.id)
      .pipe(
        finalize(() => {
          this.reservaCancelando.set(null);
        }),
      )
      .subscribe({
        next: () => {
          this.mensaje.set('Reserva cancelada correctamente.');

          this.reservas.update((reservas) => reservas.filter((item) => item.id !== reserva.id));
        },
        error: (error) => {
          console.error('ERROR CANCELANDO RESERVA:', error);

          this.mensaje.set(
            error?.error?.mensaje ??
              error?.error?.message ??
              'No se ha podido cancelar la reserva.',
          );
        },
      });
  }

  esCancelando(reservaId: number): boolean {
    return this.reservaCancelando() === reservaId;
  }

  formatearFecha(fecha: string): string {
    const [year, month, day] = fecha.split('-');

    const date = new Date(Number(year), Number(month) - 1, Number(day));

    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
}
