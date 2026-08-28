import { Component, OnInit, inject } from '@angular/core';

import { ReservaService } from '../../core/services/reserva/reserva';

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [],
  templateUrl: './reservas.html',
  styleUrl: './reservas.scss',
})
export class Reservas implements OnInit {
  private readonly reservaService = inject(ReservaService);

  ngOnInit(): void {
    this.reservaService.obtenerDisponibilidad('2026-08-28').subscribe({
      next: (disponibilidad) => {
        console.log('DISPONIBILIDAD:', disponibilidad);
      },

      error: (error) => {
        console.error('ERROR DISPONIBILIDAD:', error);
      },
    });
  }
}
