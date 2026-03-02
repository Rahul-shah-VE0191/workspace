import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {SettingComponent} from "./setting.component";
import {UserProfileComponent} from "../../../shared/component/user-profile/user-profile.component";
import {UserDashboardComponent} from "../../../shared/component/user-dashboard/user-dashboard.component";
import {DashboardAuthGuard} from "../../../core/guards/dashboard-auth.guard";
const routes: Routes = [
    {
        path: '',
        component: SettingComponent,
        children: [{
            path: '',
            component: UserProfileComponent
        },{
            path: 'user-profile',
            component: UserProfileComponent
        }
        ,{
            path: 'user-dashboard',
            component: UserDashboardComponent,
            canActivate:[DashboardAuthGuard]
        }
        ]
    }]

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class SettingRoutingModule {
}
