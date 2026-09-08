import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { LoginRequest } from '../../models/login-request.model';
import { LoginResponse } from '../../models/login-response.model';
import { RegistroRequest } from '../../models/registro-request.model';
import { UsuarioResponse } from '../../models/usuario-response.model';
import { TokenService } from '../token/token.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenService = inject(TokenService);

  private readonly apiUrl = environment.apiUrl;

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, request).pipe(
      tap((response) => {
        this.tokenService.guardarToken(response.token);
      }),
    );
  }

  registro(request: RegistroRequest): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/usuarios/registro`, request);
  }

  logout(): void {
    this.tokenService.eliminarToken();
  }

  estaAutenticado(): boolean {
    return this.tokenService.existeToken();
  }

  esAdmin(): boolean {
    return this.tokenService.obtenerRol() === 'ADMIN';
  }

  obtenerMiPerfil(): Observable<UsuarioResponse> {
    return this.http.get<UsuarioResponse>(`${this.apiUrl}/usuarios/me`);
  }

  actualizarMiPerfil(datos: {
    nombre: string;
    apellidos: string;
    email: string;
  }): Observable<UsuarioResponse> {
    return this.http.put<UsuarioResponse>(`${this.apiUrl}/usuarios/me`, datos);
  }
}
