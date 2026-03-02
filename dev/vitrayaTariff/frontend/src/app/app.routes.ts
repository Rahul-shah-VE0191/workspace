import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/auth/login',
    pathMatch: 'full'
  },
  // Authentication Routes
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/components/login.component').then(c => c.LoginComponent)
      },
      {
        path: 'signup',
        loadComponent: () => import('./features/auth/components/signup.component').then(c => c.SignupComponent)
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(c => c.DashboardComponent)
  },
  {
    path: 'tariffs',
    loadComponent: () => import('./features/tariffs/tariff-list.component').then(c => c.TariffListComponent)
  },
  {
    path: 'calculations',
    loadComponent: () => import('./features/calculations/calculation.component').then(c => c.CalculationComponent)
  },
  {
    path: 'reports',
    loadComponent: () => import('./features/reports/reports.component').then(c => c.ReportsComponent)
  },
  {
    path: 'profile',
    loadComponent: () => import('./features/profile/profile.component').then(c => c.ProfileComponent)
  },
  {
    path: 'settings',
    loadComponent: () => import('./features/settings/settings.component').then(c => c.SettingsComponent)
  },
  {
    path: 'help',
    loadComponent: () => import('./features/help/help.component').then(c => c.HelpComponent)
  },
  { path: 'upload', loadComponent: () => import('./features/ocr/ocr-upload/ocr-upload.component').then(c => c.OcrUploadComponent) },
  { path: 'documents', loadComponent: () => import('./features/ocr/documents-list/documents-list.component').then(c => c.DocumentsListComponent) },
  { path: 'pdf-viewer', loadComponent: () => import('./features/ocr/pdf-viewer/pdf-viewer.component').then(c => c.PdfViewerComponent) },

{
  path: 'claim-list',
  loadComponent: () => import('./features/claim/claim-list/claim-list.component').then(c => c.ClaimListComponent)
},

{
  path: 'claim-list',
  loadComponent: () => import('./features/claim/claim-list/claim-list.component').then(c => c.ClaimListComponent)
},
{
  path: 'pdf-upload-orient',
  loadComponent: () => import('./features/pdf-upload-orient/pdf-upload-orient.component').then(c => c.PdfUploadOrientComponent)
},
{
  path: '**',
  loadComponent: () => import('./shared/components/not-found/not-found.component').then(c => c.NotFoundComponent)
},


];
