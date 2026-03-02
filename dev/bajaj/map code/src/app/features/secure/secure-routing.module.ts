import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {SecureComponent} from "./secure.component";
import { AdminGuard } from '../../core/guards/admin.guard';
import { adminEditorAccessGuard } from '../../core/guards/admin-editor-access.guard';

const routes: Routes = [{
  path: '',
  component: SecureComponent,
  children: [
    {path: 'claim', loadChildren: () => import('./claims/claims.module').then(m => m.ClaimsModule)},
    {path: 'setting', loadChildren: () => import('./setting/setting.module').then(m => m.SettingModule)},
    {path: 'report', loadChildren: () => import('./report/report.module').then(m => m.ReportModule)},
    {path: 'dashboard', loadChildren: () => import('./dashboard/dashboard.module').then(m => m.DashboardModule)},
    {path: 'support', loadChildren: () => import('./support/support.module').then(m => m.SupportModule)},
    {path: 'analytics',  canActivate: [AdminGuard], loadChildren: () => import('./analytics/analytics.module').then(m => m.AnalyticsModule)},
    {
      path: 'reportResponse',
      canActivate: [adminEditorAccessGuard],
      data: { roles: ['EDITOR', 'ADMIN'] }
      , loadChildren: () => import('./report-response/report-response.module').then(m => m.ReportResponseModule)
    },
  ]
}]
//  canActivate: [AdminGuard],
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SecureRoutingModule {
}
