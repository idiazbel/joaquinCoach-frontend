import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DisponibilidadResponse } from '../../models/disponibilidad-response.model';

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
}
