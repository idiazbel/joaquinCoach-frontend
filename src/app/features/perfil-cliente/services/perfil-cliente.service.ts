import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  ActualizarMiPerfilCliente,
  ActualizarPerfilClienteAdmin,
  PerfilCliente,
} from '../models/perfil-cliente.model';

@Injectable({
  providedIn: 'root',
})
export class PerfilClienteService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/perfiles-cliente';

  /* =========================
     CLIENTE
     ========================= */

  obtenerMiPerfil(): Observable<PerfilCliente> {
    return this.http.get<PerfilCliente>(`${this.apiUrl}/me`);
  }

  actualizarMiPerfil(datos: ActualizarMiPerfilCliente): Observable<PerfilCliente> {
    return this.http.put<PerfilCliente>(`${this.apiUrl}/me`, datos);
  }

  /* =========================
     ADMIN
     ========================= */

  obtenerPerfilPorUsuarioId(usuarioId: number): Observable<PerfilCliente> {
    return this.http.get<PerfilCliente>(`${this.apiUrl}/usuario/${usuarioId}`);
  }

  listarPerfiles(): Observable<PerfilCliente[]> {
    return this.http.get<PerfilCliente[]>(this.apiUrl);
  }

  actualizarPerfilComoAdmin(
    usuarioId: number,
    datos: ActualizarPerfilClienteAdmin,
  ): Observable<PerfilCliente> {
    return this.http.put<PerfilCliente>(`${this.apiUrl}/usuario/${usuarioId}`, datos);
  }
}
