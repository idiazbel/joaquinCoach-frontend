import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth/auth.service';
import { ReservaService } from '../../core/services/reserva/reserva';
import { ReservaResponse } from '../../core/models/reserva-response.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly reservaService = inject(ReservaService);

  proximaReserva = signal<ReservaResponse | null>(null);

  cargandoReserva = signal(true);

  ngOnInit(): void {
    this.cargarProximaReserva();
  }

  cargarProximaReserva(): void {
    this.cargandoReserva.set(true);

    this.reservaService.listarMisReservas().subscribe({
      next: (reservas) => {
        const reservasActivas = reservas
          .filter((reserva) => reserva.estado === 'ACTIVA')
          .sort((a, b) => {
            const fechaA = `${a.fecha}T${a.horaInicio}`;
            const fechaB = `${b.fecha}T${b.horaInicio}`;

            return fechaA.localeCompare(fechaB);
          });

        this.proximaReserva.set(reservasActivas[0] ?? null);
        this.cargandoReserva.set(false);
      },
      error: (error) => {
        console.error('ERROR CARGANDO PRÓXIMA RESERVA:', error);

        this.proximaReserva.set(null);
        this.cargandoReserva.set(false);
      },
    });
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

  cerrarSesion(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
