import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ActualizarMiPerfilCliente, PerfilCliente } from './models/perfil-cliente.model';

import { PerfilClienteService } from './services/perfil-cliente.service';

@Component({
  selector: 'app-perfil-cliente',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './perfil-cliente.html',
  styleUrl: './perfil-cliente.scss',
})
export class PerfilClienteComponent implements OnInit {
  private readonly perfilClienteService = inject(PerfilClienteService);

  perfil = signal<PerfilCliente | null>(null);

  cargando = signal(true);

  guardando = signal(false);

  error = signal('');

  mensaje = signal('');

  /* =========================
     FORMULARIO
     ========================= */

  fechaNacimiento = '';

  objetivo = '';

  nivel = '';

  experiencia = '';

  /* =========================
     INICIO
     ========================= */

  ngOnInit(): void {
    this.cargarPerfil();
  }

  /* =========================
     CARGAR PERFIL
     ========================= */

  cargarPerfil(): void {
    this.cargando.set(true);

    this.error.set('');

    this.perfilClienteService.obtenerMiPerfil().subscribe({
      next: (perfil) => {
        this.perfil.set(perfil);

        this.fechaNacimiento = perfil.fechaNacimiento ?? '';

        this.objetivo = perfil.objetivo ?? '';

        this.nivel = perfil.nivel ?? '';

        this.experiencia = perfil.experiencia ?? '';

        this.cargando.set(false);
      },

      error: (error: unknown) => {
        console.error('ERROR CARGANDO PERFIL CLIENTE:', error);

        this.error.set('No se ha podido cargar tu perfil.');

        this.cargando.set(false);
      },
    });
  }

  /* =========================
     GUARDAR
     ========================= */

  guardar(): void {
    if (this.guardando()) {
      return;
    }

    this.guardando.set(true);

    this.error.set('');

    this.mensaje.set('');

    const datos: ActualizarMiPerfilCliente = {
      fechaNacimiento: this.fechaNacimiento || null,

      objetivo: this.objetivo.trim() || null,

      nivel: this.nivel.trim() || null,

      experiencia: this.experiencia.trim() || null,
    };

    this.perfilClienteService.actualizarMiPerfil(datos).subscribe({
      next: (perfil) => {
        this.perfil.set(perfil);

        this.fechaNacimiento = perfil.fechaNacimiento ?? '';

        this.objetivo = perfil.objetivo ?? '';

        this.nivel = perfil.nivel ?? '';

        this.experiencia = perfil.experiencia ?? '';

        this.mensaje.set('Perfil actualizado correctamente.');

        this.guardando.set(false);
      },

      error: (error: unknown) => {
        console.error('ERROR ACTUALIZANDO PERFIL CLIENTE:', error);

        this.error.set('No se ha podido actualizar el perfil.');

        this.guardando.set(false);
      },
    });
  }
}
