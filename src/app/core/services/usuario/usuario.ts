import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { UsuarioResponse } from '../../models/usuario-response.model';
import { ActualizarPerfilRequest } from '../../models/actualizar-perfil-request.model';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/usuarios';

  obtenerMiPerfil(): Observable<UsuarioResponse> {
    return this.http.get<UsuarioResponse>(
      `${this.apiUrl}/me`
    );
  }

  actualizarMiPerfil(
    datos: ActualizarPerfilRequest
  ): Observable<UsuarioResponse> {
    return this.http.put<UsuarioResponse>(
      `${this.apiUrl}/me`,
      datos
    );
  }
}
