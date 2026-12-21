import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', title: 'Log in · Meridian NetBanking', loadComponent: () => import('./pages/login').then((m) => m.LoginPage) },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', title: 'Overview · Meridian NetBanking', loadComponent: () => import('./pages/dashboard').then((m) => m.DashboardPage) },
      { path: 'accounts/:accountNo', title: 'Statement · Meridian NetBanking', loadComponent: () => import('./pages/statement').then((m) => m.StatementPage) },
      { path: 'transfer', title: 'Send money · Meridian NetBanking', loadComponent: () => import('./pages/transfer').then((m) => m.TransferPage) },
      { path: 'cards', title: 'Cards · Meridian NetBanking', loadComponent: () => import('./pages/cards').then((m) => m.CardsPage) },
      { path: 'profile', title: 'Profile and privacy · Meridian NetBanking', loadComponent: () => import('./pages/profile').then((m) => m.ProfilePage) },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
