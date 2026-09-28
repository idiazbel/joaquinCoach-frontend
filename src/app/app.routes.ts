import { Routes } from '@angular/router';

import { Home } from './features/home/home';
import { Login } from './features/login/login';
import { Dashboard } from './features/dashboard/dashboard';
import { Registro } from './features/registro/registro';
import { Reservas } from './features/reservas/reservas';
import { MisReservas } from './features/mis-reservas/mis-reservas';
import { Perfil } from './features/perfil/perfil';
import { ResetPassword } from './features/reset-password/reset-password';
import { Usuarios } from './features/usuarios/usuarios';
import { Servicios } from './features/servicios/servicios';
import { authGuard } from './core/guards/auth-guard';
import { adminGuard } from './core/guards/admin-guard';

import { Layout } from './features/layout/layout';

export const routes: Routes = [
  // =========================================================
  // RUTAS PÚBLICAS
  // =========================================================

  {
    path: '',
    component: Home,
  },

  {
    path: 'servicios',
    component: Servicios,
  },

  {
    path: 'login',
    component: Login,
  },

  {
    path: 'registro',
    component: Registro,
  },

  {
    path: 'reset-password',
    component: ResetPassword,
  },

  // =========================================================
  // APLICACIÓN AUTENTICADA
  // =========================================================

  {
    path: '',
    component: Layout,
    canActivate: [authGuard],

    children: [
      {
        path: 'dashboard',
        component: Dashboard,
      },

      {
        path: 'perfil',
        component: Perfil,
      },

      {
        path: 'perfil-cliente',
        loadComponent: () =>
          import('./features/perfil-cliente/perfil-cliente').then((m) => m.PerfilClienteComponent),
        canActivate: [authGuard],
      },

      {
        path: 'reservas',
        component: Reservas,
      },

      {
        path: 'mis-reservas',
        component: MisReservas,
      },

      // =====================================================
      // ADMINISTRACIÓN
      // =====================================================

      {
        path: 'admin',
        loadComponent: () => import('./features/admin/admin').then((m) => m.Admin),

        canActivate: [adminGuard],
      },

      {
        path: 'admin/agenda',
        loadComponent: () => import('./features/agenda/agenda').then((m) => m.Agenda),

        canActivate: [adminGuard],
      },

      {
        path: 'admin/usuarios',
        component: Usuarios,
        canActivate: [adminGuard],
      },
    ],
  },

  // =========================================================
  // CUALQUIER RUTA DESCONOCIDA
  // =========================================================

  {
    path: '**',
    redirectTo: '',
  },
];
