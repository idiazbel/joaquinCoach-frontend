import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss'
})
export class ResetPassword {

  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);

  token = '';

  cargando = false;
  exito = false;
  error = '';

  resetForm = this.fb.group({
    nuevaPassword: [
      '',
      [
        Validators.required,
        Validators.minLength(4)
      ]
    ],
    repetirPassword: [
      '',
      [
        Validators.required
      ]
    ]
  });

  constructor() {
    this.route.queryParamMap.subscribe(params => {
      this.token = params.get('token') ?? '';

      if (!this.token) {
        this.error = 'El enlace de recuperación no es válido.';
      }
    });
  }

  restablecerPassword(): void {

    this.error = '';

    if (!this.token) {
      this.error = 'El enlace de recuperación no es válido.';
      return;
    }

    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    const nuevaPassword = this.resetForm.value.nuevaPassword ?? '';
    const repetirPassword = this.resetForm.value.repetirPassword ?? '';

    if (nuevaPassword !== repetirPassword) {
      this.error = 'Las contraseñas no coinciden.';
      return;
    }

    this.cargando = true;

    this.http.post(
      '/api/auth/reset-password',
      {
        token: this.token,
        nuevaPassword: nuevaPassword
      }
    ).subscribe({

      next: () => {
        this.cargando = false;
        this.exito = true;
        this.resetForm.reset();
      },

      error: (error) => {
        this.cargando = false;

        if (error.status === 400) {
          this.error = 'El enlace no es válido o ha caducado.';
        } else {
          this.error = 'No se ha podido restablecer la contraseña. Inténtalo de nuevo.';
        }
      }
    });
  }

  irAlLogin(): void {
    this.router.navigate(['/login']);
  }
}
