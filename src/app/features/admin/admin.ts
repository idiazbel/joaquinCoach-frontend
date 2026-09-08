import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
} from '@angular/router';

import { FormsModule } from '@angular/forms';

import { ReservaAdminService } from '../../core/services/reserva/reserva-admin';
import { ReservaAdminResponse } from '../../core/models/reserva-admin-response.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class Admin implements OnInit {
  private readonly reservaAdminService = inject(ReservaAdminService);

  // =========================
  // RESERVAS
  // =========================

  reservas = signal<ReservaAdminResponse[]>([]);

  reservaSeleccionada = signal<ReservaAdminResponse | null>(null);

  // =========================
  // ESTADO
  // =========================

  cargando = signal(false);

  cancelando = signal(false);

  error = signal('');

  // =========================
  // FILTROS
  // =========================

  textoBusqueda = signal('');

  filtroEstado = signal<'TODAS' | 'ACTIVA' | 'CANCELADA'>('TODAS');

  filtroFecha = signal('');

  orden = signal<'ASC' | 'DESC'>('ASC');

  // =========================
  // ESTADÍSTICAS
  // =========================

  totalReservas = computed(() => this.reservas().length);

  reservasActivas = computed(
    () => this.reservas().filter((reserva) => reserva.estado === 'ACTIVA').length,
  );

  reservasCanceladas = computed(
    () => this.reservas().filter((reserva) => reserva.estado === 'CANCELADA').length,
  );

  // =========================
  // RESERVAS FILTRADAS
  // =========================

  reservasFiltradas = computed(() => {
    const reservas = [...this.reservas()];

    const texto = this.textoBusqueda().trim().toLowerCase();

    const estado = this.filtroEstado();

    const fecha = this.filtroFecha();

    const orden = this.orden();

    const filtradas = reservas.filter((reserva) => {
      const nombreCompleto = `${reserva.nombreUsuario} ${reserva.apellidosUsuario}`.toLowerCase();

      const email = reserva.emailUsuario.toLowerCase();

      const coincideTexto = !texto || nombreCompleto.includes(texto) || email.includes(texto);

      const coincideEstado = estado === 'TODAS' || reserva.estado === estado;

      const coincideFecha = !fecha || reserva.fecha === fecha;

      return coincideTexto && coincideEstado && coincideFecha;
    });

    filtradas.sort((a, b) => {
      const fechaHoraA = `${a.fecha}T${a.horaInicio}`;

      const fechaHoraB = `${b.fecha}T${b.horaInicio}`;

      return orden === 'ASC'
        ? fechaHoraA.localeCompare(fechaHoraB)
        : fechaHoraB.localeCompare(fechaHoraA);
    });

    return filtradas;
  });

  totalFiltradas = computed(() => this.reservasFiltradas().length);

  // =========================
  // INIT
  // =========================

  ngOnInit(): void {
    this.cargarReservas();
  }

  // =========================
  // CARGAR RESERVAS
  // =========================

  cargarReservas(): void {
    this.cargando.set(true);

    this.error.set('');

    this.reservaAdminService.listarTodasLasReservas().subscribe({
      next: (reservas) => {
        this.reservas.set(reservas);

        this.cargando.set(false);
      },

      error: (error) => {
        console.error('ERROR RESERVAS ADMIN:', error);

        this.reservas.set([]);

        this.error.set('No se han podido cargar las reservas.');

        this.cargando.set(false);
      },
    });
  }

  // =========================
  // FILTROS
  // =========================

  cambiarEstado(estado: 'TODAS' | 'ACTIVA' | 'CANCELADA'): void {
    this.filtroEstado.set(estado);
  }

  cambiarOrden(orden: 'ASC' | 'DESC'): void {
    this.orden.set(orden);
  }

  limpiarFiltros(): void {
    this.textoBusqueda.set('');

    this.filtroEstado.set('TODAS');

    this.filtroFecha.set('');

    this.orden.set('ASC');
  }

  // =========================
  // PANEL DE DETALLE
  // =========================

  abrirDetalle(reserva: ReservaAdminResponse): void {
    this.error.set('');

    this.reservaSeleccionada.set(reserva);
  }

  cerrarDetalle(): void {
    if (this.cancelando()) {
      return;
    }

    this.reservaSeleccionada.set(null);
  }

  // =========================
  // CANCELAR RESERVA
  // =========================

  cancelarReserva(): void {
    const reserva = this.reservaSeleccionada();

    if (!reserva) {
      return;
    }

    if (reserva.estado === 'CANCELADA') {
      return;
    }

    const confirmado = window.confirm(
      `¿Quieres cancelar la reserva de ${reserva.nombreUsuario} ${reserva.apellidosUsuario}?`,
    );

    if (!confirmado) {
      return;
    }

    this.cancelando.set(true);

    this.error.set('');

    this.reservaAdminService.cancelarReserva(reserva.id).subscribe({
      next: () => {
        this.reservas.update((reservas) =>
          reservas.map((item) =>
            item.id === reserva.id
              ? {
                  ...item,
                  estado: 'CANCELADA',
                }
              : item,
          ),
        );

        this.reservaSeleccionada.set(null);

        this.cancelando.set(false);
      },

      error: (error) => {
        console.error('ERROR CANCELANDO RESERVA:', error);

        this.error.set('No se ha podido cancelar la reserva.');

        this.cancelando.set(false);
      },
    });
  }

  // =========================
  // FECHA
  // =========================

  formatearFecha(fecha: string): string {
    const [anio, mes, dia] = fecha.split('-').map(Number);

    const fechaLocal = new Date(anio, mes - 1, dia);

    return new Intl.DateTimeFormat('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(fechaLocal);
  }
}
