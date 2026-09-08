import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../core/services/auth/auth.service';
import { UsuarioResponse } from '../../core/models/usuario-response.model';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [DatePipe, FormsModule],
  templateUrl: './perfil.html',
  styleUrl: './perfil.scss',
})
export class Perfil implements OnInit {

  private readonly authService = inject(AuthService);

  usuario = signal<UsuarioResponse | null>(null);

  editando = signal(false);
  guardando = signal(false);

  nombre = signal('');
  apellidos = signal('');
  email = signal('');

  cargando = signal(true);
  error = signal('');
  mensaje = signal('');

  ngOnInit(): void {
    this.cargarPerfil();
  }

  cargarPerfil(): void {
    this.cargando.set(true);
    this.error.set('');
    this.mensaje.set('');

    this.authService.obtenerMiPerfil().subscribe({
      next: (usuario) => {

        console.log('PERFIL RECIBIDO:', usuario);

        this.usuario.set(usuario);

        this.nombre.set(usuario.nombre);
        this.apellidos.set(usuario.apellidos);
        this.email.set(usuario.email);

        this.cargando.set(false);

        console.log('CARGANDO:', this.cargando());
        console.log('USUARIO:', this.usuario());
      },

      error: (error) => {

        console.error('ERROR PERFIL:', error);

        this.error.set('No se ha podido cargar tu perfil.');
        this.cargando.set(false);
      },
    });
  }

  activarEdicion(): void {

    const usuario = this.usuario();

    if (!usuario) {
      return;
    }

    this.nombre.set(usuario.nombre);
    this.apellidos.set(usuario.apellidos);
    this.email.set(usuario.email);

    this.mensaje.set('');
    this.error.set('');
    this.editando.set(true);
  }

  cancelarEdicion(): void {

    const usuario = this.usuario();

    if (usuario) {
      this.nombre.set(usuario.nombre);
      this.apellidos.set(usuario.apellidos);
      this.email.set(usuario.email);
    }

    this.mensaje.set('');
    this.error.set('');
    this.editando.set(false);
  }

  guardarCambios(): void {

    this.error.set('');
    this.mensaje.set('');

    if (
      !this.nombre().trim() ||
      !this.apellidos().trim() ||
      !this.email().trim()
    ) {
      this.error.set('Todos los campos son obligatorios.');
      return;
    }

    this.guardando.set(true);

    this.authService.actualizarMiPerfil({
      nombre: this.nombre().trim(),
      apellidos: this.apellidos().trim(),
      email: this.email().trim(),
    }).subscribe({

      next: (usuario) => {

        this.usuario.set(usuario);

        this.nombre.set(usuario.nombre);
        this.apellidos.set(usuario.apellidos);
        this.email.set(usuario.email);

        this.editando.set(false);
        this.guardando.set(false);

        this.mensaje.set('Perfil actualizado correctamente.');
      },

      error: (error) => {

        console.error('ERROR ACTUALIZANDO PERFIL:', error);

        this.guardando.set(false);

        if (error.status === 409) {
          this.error.set('Ese email ya está registrado.');
        } else if (error.status === 400) {
          this.error.set('Los datos introducidos no son válidos.');
        } else {
          this.error.set('No se ha podido actualizar el perfil.');
        }
      },
    });
  }
}

