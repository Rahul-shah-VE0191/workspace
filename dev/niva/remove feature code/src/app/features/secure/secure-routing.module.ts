import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {SecureComponent} from "./secure.component";

const routes: Routes = [{
  path: '',
  component: SecureComponent,
  children: [
    {path: 'claim', loadChildren: () => import('./claims/claims.module').then(m => m.ClaimsModule)},
    {path: 'setting', loadChildren: () => import('./setting/setting.module').then(m => m.SettingModule)},
    {path: 'report', loadChildren: () => import('./report/report.module').then(m => m.ReportModule)},
    {path: 'dashboard', loadChildren: () => import('./dashboard/dashboard.module').then(m => m.DashboardModule)},
    {path: 'support', loadChildren: () => import('./support/support.module').then(m => m.SupportModule)},
    {path: 'support', loadChildren: () => import('./support/support.module').then(m => m.SupportModule)},
  ]
}]


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SecureRoutingModule {
}
