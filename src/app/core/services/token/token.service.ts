import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class TokenService {
  private readonly TOKEN_KEY = 'jcoach_token';

  guardarToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  obtenerToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  eliminarToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  existeToken(): boolean {
    return !!this.obtenerToken();
  }

  obtenerPayload(): any | null {
    const token = this.obtenerToken();

    if (!token) {
      return null;
    }

    try {
      const partes = token.split('.');

      if (partes.length !== 3) {
        return null;
      }

      const payloadBase64 = partes[1];

      const payloadJson = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));

      return JSON.parse(payloadJson);
    } catch {
      return null;
    }
  }

  obtenerRol(): string | null {
    const payload = this.obtenerPayload();

    if (!payload) {
      return null;
    }

    return payload.rol ?? null;
  }
}
