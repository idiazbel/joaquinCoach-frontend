import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ReservaAdminResponse } from '../../models/reserva-admin-response.model';

@Injectable({
  providedIn: 'root',
})
export class ReservaAdminService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/reservas';

  listarTodasLasReservas(): Observable<ReservaAdminResponse[]> {
    return this.http.get<ReservaAdminResponse[]>(
      `${this.apiUrl}/admin`,
    );
  }

  cancelarReserva(reservaId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/admin/${reservaId}`,
    );
  }
}
