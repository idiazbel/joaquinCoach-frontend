import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AgendaSesionResponse } from '../../models/agenda-sesion-response.model';

@Injectable({
  providedIn: 'root',
})
export class AgendaService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/reservas/admin/agenda';

  obtenerAgenda(fecha: string): Observable<AgendaSesionResponse[]> {
    const params = new HttpParams().set('fecha', fecha);

    return this.http.get<AgendaSesionResponse[]>(
      this.apiUrl,
      { params },
    );
  }
}
