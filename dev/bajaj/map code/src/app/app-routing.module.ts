import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {AuthGuard} from "./core/guards/auth.guard";

const routes: Routes = [
    {path: '', loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule)},
    {
        path: 'secure',
        loadChildren: () => import('./features/secure/secure.module').then(m => m.SecureModule),
        canActivate: [AuthGuard]
    },
    {
        path: 'iframe',
        loadChildren: () => import('./features/secure/secure.module').then(m => m.SecureModule)
    },
    {path: '**', redirectTo: '/login'}];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
})
export class AppRoutingModule {
}
