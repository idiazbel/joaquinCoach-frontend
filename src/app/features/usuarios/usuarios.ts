import { Component, OnInit, computed, inject, signal } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AdminCrearUsuarioRequest, AdminService } from '../../core/services/admin/admin.services';

import { TokenService } from '../../core/services/token/token.service';
import { UsuarioResponse } from '../../core/models/usuario-response.model';

import { PerfilClienteService } from '../perfil-cliente/services/perfil-cliente.service';
import {
  ActualizarPerfilClienteAdmin,
  PerfilCliente,
} from '../perfil-cliente/models/perfil-cliente.model';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.scss',
})
export class Usuarios implements OnInit {
  private readonly adminService = inject(AdminService);

  private readonly tokenService = inject(TokenService);

  private readonly perfilClienteService = inject(PerfilClienteService);

  usuarios = signal<UsuarioResponse[]>([]);

  usuarioSeleccionado = signal<UsuarioResponse | null>(null);

  cargando = signal(true);

  procesando = signal(false);

  error = signal('');

  /* =========================
     NUEVO USUARIO
     ========================= */

  mostrarFormularioNuevoUsuario = signal(false);

  creandoUsuario = signal(false);

  errorNuevoUsuario = signal('');

  mensajeNuevoUsuario = signal('');

  nuevoNombre = '';

  nuevoApellidos = '';

  nuevoEmail = '';

  nuevoTelefono = '';

  /* =========================
     FILTROS
     ========================= */

  textoBusqueda = signal('');

  filtroRol = signal<'TODOS' | 'CLIENTE' | 'ADMIN'>('TODOS');

  /* =========================
     PERFIL DE CLIENTE
     ========================= */

  perfilCliente = signal<PerfilCliente | null>(null);

  cargandoPerfilCliente = signal(false);

  guardandoPerfilCliente = signal(false);

  errorPerfilCliente = signal('');

  mensajePerfilCliente = signal('');

  fechaNacimientoCliente = '';

  objetivoCliente = '';

  nivelCliente = '';

  experienciaCliente = '';

  limitacionesCliente = '';

  observacionesCliente = '';

  estadoCliente = 'ACTIVO';

  /* =========================
     ESTADÍSTICAS
     ========================= */

  totalUsuarios = computed(() => this.usuarios().length);

  totalClientes = computed(
    () => this.usuarios().filter((usuario) => usuario.rol === 'CLIENTE').length,
  );

  totalAdministradores = computed(
    () => this.usuarios().filter((usuario) => usuario.rol === 'ADMIN').length,
  );

  /* =========================
     FILTRADO
     ========================= */

  usuariosFiltrados = computed(() => {
    const texto = this.textoBusqueda().trim().toLowerCase();

    const rol = this.filtroRol();

    return this.usuarios().filter((usuario) => {
      const nombreCompleto = `${usuario.nombre} ${usuario.apellidos}`.toLowerCase();

      const email = usuario.email.toLowerCase();

      const coincideTexto = !texto || nombreCompleto.includes(texto) || email.includes(texto);

      const coincideRol = rol === 'TODOS' || usuario.rol === rol;

      return coincideTexto && coincideRol;
    });
  });

  totalFiltrados = computed(() => this.usuariosFiltrados().length);

  /* =========================
     INICIO
     ========================= */

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  /* =========================
     CARGAR USUARIOS
     ========================= */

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

        this.usuarios.set([]);

        this.error.set('No se han podido cargar los usuarios.');

        this.cargando.set(false);
      },
    });
  }

  /* =========================
     NUEVO USUARIO
     ========================= */

  abrirFormularioNuevoUsuario(): void {
    if (this.creandoUsuario()) {
      return;
    }

    this.cerrarDetalle();

    this.limpiarFormularioNuevoUsuario();

    this.mostrarFormularioNuevoUsuario.set(true);
  }

  cerrarFormularioNuevoUsuario(): void {
    if (this.creandoUsuario()) {
      return;
    }

    this.mostrarFormularioNuevoUsuario.set(false);

    this.limpiarFormularioNuevoUsuario();
  }

  limpiarFormularioNuevoUsuario(): void {
    this.nuevoNombre = '';

    this.nuevoApellidos = '';

    this.nuevoEmail = '';

    this.nuevoTelefono = '';

    this.errorNuevoUsuario.set('');

    this.mensajeNuevoUsuario.set('');
  }

  crearUsuario(): void {
    if (this.creandoUsuario()) {
      return;
    }

    const nombre = this.nuevoNombre.trim();

    const apellidos = this.nuevoApellidos.trim();

    const email = this.nuevoEmail.trim().toLowerCase();

    const telefono = this.nuevoTelefono.trim();

    if (!nombre) {
      this.errorNuevoUsuario.set('El nombre es obligatorio.');
      return;
    }

    if (!apellidos) {
      this.errorNuevoUsuario.set('Los apellidos son obligatorios.');
      return;
    }

    if (!email) {
      this.errorNuevoUsuario.set('El email es obligatorio.');
      return;
    }

    if (!email.includes('@')) {
      this.errorNuevoUsuario.set('Introduce un email válido.');
      return;
    }

    this.creandoUsuario.set(true);

    this.errorNuevoUsuario.set('');

    this.mensajeNuevoUsuario.set('');

    const datos: AdminCrearUsuarioRequest = {
      nombre,
      apellidos,
      email,
      telefono,
      rol: 'CLIENTE',
    };

    this.adminService.crearUsuario(datos).subscribe({
      next: (usuarioCreado: UsuarioResponse) => {
        this.usuarios.update((usuarios) => [...usuarios, usuarioCreado]);

        this.mensajeNuevoUsuario.set(
          `Usuario creado correctamente. Se ha enviado un correo de activación a ${usuarioCreado.email}.`,
        );

        this.creandoUsuario.set(false);

        this.nuevoNombre = '';

        this.nuevoApellidos = '';

        this.nuevoEmail = '';

        this.nuevoTelefono = '';
      },

      error: (error: unknown) => {
        console.error('ERROR CREANDO USUARIO:', error);

        this.errorNuevoUsuario.set(
          'No se ha podido crear el usuario. Comprueba los datos e inténtalo de nuevo.',
        );

        this.creandoUsuario.set(false);
      },
    });
  }

  /* =========================
     FILTROS
     ========================= */

  cambiarRolFiltro(rol: 'TODOS' | 'CLIENTE' | 'ADMIN'): void {
    this.filtroRol.set(rol);
  }

  limpiarFiltros(): void {
    this.textoBusqueda.set('');

    this.filtroRol.set('TODOS');
  }

  /* =========================
     DETALLE
     ========================= */

  abrirDetalle(usuario: UsuarioResponse): void {
    this.error.set('');

    this.cerrarFormularioNuevoUsuario();

    this.usuarioSeleccionado.set(usuario);

    this.limpiarPerfilCliente();

    if (usuario.rol === 'CLIENTE') {
      this.cargarPerfilCliente(usuario.id);
    }
  }

  cerrarDetalle(): void {
    if (this.procesando() || this.guardandoPerfilCliente()) {
      return;
    }

    this.usuarioSeleccionado.set(null);

    this.limpiarPerfilCliente();
  }

  /* =========================
     PERFIL CLIENTE
     ========================= */

  cargarPerfilCliente(usuarioId: number): void {
    this.cargandoPerfilCliente.set(true);

    this.errorPerfilCliente.set('');

    this.mensajePerfilCliente.set('');

    this.perfilClienteService.obtenerPerfilPorUsuarioId(usuarioId).subscribe({
      next: (perfil) => {
        this.perfilCliente.set(perfil);

        this.fechaNacimientoCliente = perfil.fechaNacimiento ?? '';

        this.objetivoCliente = perfil.objetivo ?? '';

        this.nivelCliente = perfil.nivel ?? '';

        this.experienciaCliente = perfil.experiencia ?? '';

        this.limitacionesCliente = perfil.limitaciones ?? '';

        this.observacionesCliente = perfil.observaciones ?? '';

        this.estadoCliente = perfil.estado || 'ACTIVO';

        this.cargandoPerfilCliente.set(false);
      },

      error: (error: unknown) => {
        console.error('ERROR CARGANDO PERFIL CLIENTE:', error);

        this.perfilCliente.set(null);

        this.errorPerfilCliente.set('No se ha podido cargar el perfil deportivo.');

        this.cargandoPerfilCliente.set(false);
      },
    });
  }

  guardarPerfilCliente(): void {
    const usuario = this.usuarioSeleccionado();

    if (!usuario || usuario.rol !== 'CLIENTE') {
      return;
    }

    if (this.guardandoPerfilCliente()) {
      return;
    }

    this.guardandoPerfilCliente.set(true);

    this.errorPerfilCliente.set('');

    this.mensajePerfilCliente.set('');

    const datos: ActualizarPerfilClienteAdmin = {
      fechaNacimiento: this.fechaNacimientoCliente || null,

      objetivo: this.objetivoCliente.trim() || null,

      nivel: this.nivelCliente.trim() || null,

      experiencia: this.experienciaCliente.trim() || null,

      limitaciones: this.limitacionesCliente.trim() || null,

      observaciones: this.observacionesCliente.trim() || null,

      estado: this.estadoCliente || 'ACTIVO',
    };

    this.perfilClienteService.actualizarPerfilComoAdmin(usuario.id, datos).subscribe({
      next: (perfil) => {
        this.perfilCliente.set(perfil);

        this.fechaNacimientoCliente = perfil.fechaNacimiento ?? '';

        this.objetivoCliente = perfil.objetivo ?? '';

        this.nivelCliente = perfil.nivel ?? '';

        this.experienciaCliente = perfil.experiencia ?? '';

        this.limitacionesCliente = perfil.limitaciones ?? '';

        this.observacionesCliente = perfil.observaciones ?? '';

        this.estadoCliente = perfil.estado || 'ACTIVO';

        this.mensajePerfilCliente.set('Perfil deportivo actualizado correctamente.');

        this.guardandoPerfilCliente.set(false);
      },

      error: (error: unknown) => {
        console.error('ERROR ACTUALIZANDO PERFIL CLIENTE:', error);

        this.errorPerfilCliente.set('No se ha podido actualizar el perfil deportivo.');

        this.guardandoPerfilCliente.set(false);
      },
    });
  }

  limpiarPerfilCliente(): void {
    this.perfilCliente.set(null);

    this.cargandoPerfilCliente.set(false);

    this.guardandoPerfilCliente.set(false);

    this.errorPerfilCliente.set('');

    this.mensajePerfilCliente.set('');

    this.fechaNacimientoCliente = '';

    this.objetivoCliente = '';

    this.nivelCliente = '';

    this.experienciaCliente = '';

    this.limitacionesCliente = '';

    this.observacionesCliente = '';

    this.estadoCliente = 'ACTIVO';
  }

  /* =========================
     CAMBIO DE ROL
     ========================= */

  cambiarRol(usuario: UsuarioResponse, nuevoRol: string): void {
    if (usuario.rol === nuevoRol) {
      return;
    }

    const confirmado = window.confirm(
      `¿Quieres cambiar el rol de ${usuario.nombre} ${usuario.apellidos} de ${usuario.rol} a ${nuevoRol}?`,
    );

    if (!confirmado) {
      return;
    }

    this.procesando.set(true);

    this.error.set('');

    this.adminService.cambiarRol(usuario.id, nuevoRol).subscribe({
      next: (usuarioActualizado: UsuarioResponse) => {
        this.usuarios.update((usuarios) =>
          usuarios.map((item) => (item.id === usuarioActualizado.id ? usuarioActualizado : item)),
        );

        this.usuarioSeleccionado.set(usuarioActualizado);

        if (usuarioActualizado.rol === 'CLIENTE') {
          this.cargarPerfilCliente(usuarioActualizado.id);
        } else {
          this.limpiarPerfilCliente();
        }

        this.procesando.set(false);
      },

      error: (error: unknown) => {
        console.error('ERROR CAMBIANDO ROL:', error);

        this.error.set('No se ha podido cambiar el rol del usuario.');

        this.procesando.set(false);
      },
    });
  }

  /* =========================
     ELIMINAR USUARIO
     ========================= */

  eliminarUsuario(usuario: UsuarioResponse): void {
    const confirmado = window.confirm(
      `¿Seguro que quieres eliminar a ${usuario.nombre} ${usuario.apellidos}? Esta acción no se puede deshacer.`,
    );

    if (!confirmado) {
      return;
    }

    this.procesando.set(true);

    this.error.set('');

    this.adminService.eliminarUsuario(usuario.id).subscribe({
      next: () => {
        this.usuarios.update((usuarios) => usuarios.filter((item) => item.id !== usuario.id));

        this.usuarioSeleccionado.set(null);

        this.limpiarPerfilCliente();

        this.procesando.set(false);
      },

      error: (error: unknown) => {
        console.error('ERROR ELIMINANDO USUARIO:', error);

        this.error.set('No se ha podido eliminar el usuario.');

        this.procesando.set(false);
      },
    });
  }

  /* =========================
     UTILIDADES
     ========================= */

  obtenerClaseRol(rol: string): string {
    switch (rol) {
      case 'ADMIN':
        return 'rol-admin';

      default:
        return 'rol-cliente';
    }
  }

  obtenerIniciales(usuario: UsuarioResponse): string {
    const nombre = usuario.nombre?.trim() ?? '';

    const apellidos = usuario.apellidos?.trim() ?? '';

    return `${nombre.charAt(0)}${apellidos.charAt(0)}`.toUpperCase();
  }

  formatearFecha(fecha: string): string {
    const fechaLocal = new Date(fecha);

    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(fechaLocal);
  }

  obtenerTextoRol(rol: string): string {
    switch (rol) {
      case 'ADMIN':
        return 'Administrador';

      default:
        return 'Cliente';
    }
  }

  obtenerEmailUsuarioActual(): string | null {
    return this.tokenService.obtenerPayload()?.sub ?? null;
  }

  esUsuarioActual(usuario: UsuarioResponse): boolean {
    const emailActual = this.obtenerEmailUsuarioActual();

    return !!emailActual && emailActual.toLowerCase() === usuario.email.toLowerCase();
  }
}
