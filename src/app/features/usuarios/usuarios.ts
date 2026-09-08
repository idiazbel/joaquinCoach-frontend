import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdminService } from '../../core/services/admin/admin.services';
import { UsuarioResponse } from '../../core/models/usuario-response.model';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.scss',
})
export class Usuarios implements OnInit {
  private readonly adminService = inject(AdminService);

  usuarios = signal<UsuarioResponse[]>([]);
  cargando = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargando.set(true);
    this.error.set('');

    this.adminService.listarUsuarios().subscribe({
      next: (usuarios: UsuarioResponse[]) => {
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },

      error: (error: unknown) => {
        console.error('ERROR CARGANDO USUARIOS:', error);

        this.error.set('No se han podido cargar los usuarios.');

        this.cargando.set(false);
      },
    });
  }

  cambiarRol(usuario: UsuarioResponse): void {
    let nuevoRol: string;

    if (usuario.rol === 'CLIENTE') {
      nuevoRol = 'ENTRENADOR';
    } else if (usuario.rol === 'ENTRENADOR') {
      nuevoRol = 'ADMIN';
    } else {
      nuevoRol = 'CLIENTE';
    }

    const confirmar = confirm(
      `¿Quieres cambiar el rol de ${usuario.nombre} ${usuario.apellidos} de ${usuario.rol} a ${nuevoRol}?`,
    );

    if (!confirmar) {
      return;
    }

    this.adminService.cambiarRol(usuario.id, nuevoRol).subscribe({
      next: (usuarioActualizado: UsuarioResponse) => {
        this.usuarios.update((usuarios) =>
          usuarios.map((u) => (u.id === usuarioActualizado.id ? usuarioActualizado : u)),
        );
      },

      error: (error: unknown) => {
        console.error('ERROR CAMBIANDO ROL:', error);

        alert('No se ha podido cambiar el rol del usuario.');
      },
    });
  }

  eliminarUsuario(usuario: UsuarioResponse): void {
    const confirmar = confirm(
      `¿Seguro que quieres eliminar a ${usuario.nombre} ${usuario.apellidos}? Esta acción no se puede deshacer.`,
    );

    if (!confirmar) {
      return;
    }

    this.adminService.eliminarUsuario(usuario.id).subscribe({
      next: () => {
        this.usuarios.update((usuarios) => usuarios.filter((u) => u.id !== usuario.id));
      },

      error: (error: unknown) => {
        console.error('ERROR ELIMINANDO USUARIO:', error);

        alert('No se ha podido eliminar el usuario.');
      },
    });
  }

  obtenerClaseRol(rol: string): string {
    switch (rol) {
      case 'ADMIN':
        return 'rol-admin';

      case 'ENTRENADOR':
        return 'rol-entrenador';

      default:
        return 'rol-cliente';
    }
  }
}
