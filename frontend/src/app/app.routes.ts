import { Routes } from '@angular/router';
import { adminGuard } from './core/admin.guard';
import { CatalogPage } from './pages/catalog/catalog';
import { LoginPage } from './pages/login/login';
import { DashboardPage } from './pages/dashboard/dashboard';
import { BikeListPage } from './pages/bikes/bike-list';
import { BikeFormPage } from './pages/bikes/bike-form';

export const routes: Routes = [
  { path: '', component: CatalogPage },
  { path: 'admin/login', component: LoginPage },
  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardPage },
      { path: 'bikes', component: BikeListPage },
      { path: 'bikes/new', component: BikeFormPage },
      { path: 'bikes/:id', component: BikeFormPage }
    ]
  },
  { path: '**', redirectTo: '' }
];
