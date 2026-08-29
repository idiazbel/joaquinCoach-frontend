import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DisponibilidadResponse } from '../../models/disponibilidad-response.model';
import { ReservaResponse } from '../../models/reserva-response.model';

@Injectable({
  providedIn: 'root',
})
export class ReservaService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/reservas';

  obtenerDisponibilidad(fecha: string): Observable<DisponibilidadResponse[]> {
    const params = new HttpParams().set('fecha', fecha);

    return this.http.get<DisponibilidadResponse[]>(`${this.apiUrl}/disponibilidad`, { params });
  }

  crearReserva(fecha: string, horaInicio: string): Observable<ReservaResponse> {
    return this.http.post<ReservaResponse>(this.apiUrl, {
      fecha,
      horaInicio,
    });
  }
  listarMisReservas(): Observable<ReservaResponse[]> {
    return this.http.get<ReservaResponse[]>(`${this.apiUrl}/mis-reservas`);
  }

  cancelarReserva(reservaId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${reservaId}`);
  }
}
