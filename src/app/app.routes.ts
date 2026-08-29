import { Routes } from '@angular/router';

import { Home } from './features/home/home';
import { Login } from './features/login/login';
import { Dashboard } from './features/dashboard/dashboard';
import { Registro } from './features/registro/registro';
import { Reservas } from './features/reservas/reservas';
import { MisReservas } from './features/mis-reservas/mis-reservas';
import { Perfil } from './features/perfil/perfil';

import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    component: Home,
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
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard],
  },

  {
    path: 'perfil',
    component: Perfil,
    canActivate: [authGuard],
  },


  {
    path: 'reservas',
    component: Reservas,
    canActivate: [authGuard],
  },

  {
    path: 'mis-reservas',
    component: MisReservas,
    canActivate: [authGuard],
  },

  {
    path: '**',
    redirectTo: '',
  },
];
