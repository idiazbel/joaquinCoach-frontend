import { Component, OnInit, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth/auth.service';
import { UsuarioResponse } from '../../core/models/usuario-response.model';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './perfil.html',
  styleUrl: './perfil.scss',
})
export class Perfil implements OnInit {
  private readonly authService = inject(AuthService);

  usuario: UsuarioResponse | null = null;
  cargando = true;
  error = '';

  ngOnInit(): void {
    this.cargarPerfil();
  }

  cargarPerfil(): void {
    this.cargando = true;
    this.error = '';

    this.authService.obtenerMiPerfil().subscribe({
      next: (usuario) => {
        this.usuario = usuario;
        this.cargando = false;
      },
      error: (error) => {
        console.error('ERROR PERFIL:', error);

        this.error = 'No se ha podido cargar tu perfil.';
        this.cargando = false;
      },
    });
  }
}
