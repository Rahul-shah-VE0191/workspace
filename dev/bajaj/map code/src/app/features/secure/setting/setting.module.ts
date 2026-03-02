import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {SettingRoutingModule} from './setting-routing.module';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {UserProfileComponent} from "../../../shared/component/user-profile/user-profile.component";
import {AngularMultiSelectModule} from "angular2-multiselect-dropdown";
import {NgxDropzoneModule} from "ngx-dropzone";
import {TranslateModule} from "@ngx-translate/core";


@NgModule({
    declarations: [
        UserProfileComponent

    ],
    imports: [
        CommonModule,
        SettingRoutingModule,
        FormsModule,
        ReactiveFormsModule,
        AngularMultiSelectModule,
        NgxDropzoneModule,
        TranslateModule

    ]
})
export class SettingModule {
}
