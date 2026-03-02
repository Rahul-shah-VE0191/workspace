import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {AuthComponent} from './auth.component';
import {LoginComponent} from "./login/login.component";
import {ForgotPasswordComponent} from "./forgot-password/forgot-password.component";
import {UserProfileComponent} from "../../shared/component/user-profile/user-profile.component";
import {SettingComponent} from "../secure/setting/setting.component";
import {ResetPasswordComponent} from "./reset-password/reset-password.component";

const routes: Routes = [{
  path: '',
  component: AuthComponent,
  children: [{
    path: '',
    component: LoginComponent
  }, {
    path: 'login',
    component: LoginComponent
  }, {
    path: 'forgot-password',
    component: ForgotPasswordComponent
  },{
    path: 'reset-password/:token',
    component: ResetPasswordComponent
  },{
    path: 'setting',
    component: SettingComponent
  }]
}]


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AuthRoutingModule {
}
