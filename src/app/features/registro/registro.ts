import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth/auth.service';
import { RegistroRequest } from '../../core/models/registro-request.model';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './registro.html',
  styleUrl: './registro.scss',
})
export class Registro {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  registro: RegistroRequest = {
    nombre: '',
    apellidos: '',
    email: '',
    password: '',
  };

  error = '';
  cargando = false;

  registrar(): void {
    this.error = '';

    if (
      !this.registro.nombre.trim() ||
      !this.registro.apellidos.trim() ||
      !this.registro.email.trim() ||
      !this.registro.password.trim()
    ) {
      this.error = 'Todos los campos son obligatorios.';
      return;
    }

    this.cargando = true;

    this.authService.registro(this.registro).subscribe({
      next: () => {
        this.cargando = false;
        this.router.navigate(['/login']);
      },
      error: (error) => {
        this.cargando = false;

        this.error =
          error?.error?.message ||
          'No se ha podido crear la cuenta. Comprueba los datos e inténtalo de nuevo.';
      },
    });
  }

  volverAlLogin(): void {
    this.router.navigate(['/login']);
  }
}
