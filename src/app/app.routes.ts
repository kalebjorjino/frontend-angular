import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    loadComponent: () => import('./shared/layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'principal', pathMatch: 'full' },
      {
        path: 'principal',
        loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'escuelas',
        loadComponent: () => import('./features/escuelas/list/escuelas-list.component').then(m => m.EscuelasListComponent)
      },
      {
        path: 'departamentos',
        loadComponent: () => import('./features/departamentos/list/departamentos-list.component').then(m => m.DepartamentosListComponent)
      },
      {
        path: 'provincias',
        loadComponent: () => import('./features/provincias/list/provincias-list.component').then(m => m.ProvinciasListComponent)
      },
      {
        path: 'distritos',
        loadComponent: () => import('./features/distritos/list/distritos-list.component').then(m => m.DistritosListComponent)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
