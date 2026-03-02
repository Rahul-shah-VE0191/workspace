import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {SecureRoutingModule} from "./secure-routing.module";
import {SecureComponent} from "./secure.component";
import {NgxDropzoneModule} from "ngx-dropzone";
import {AngularMultiSelectModule} from "angular2-multiselect-dropdown";
import {SidemenuComponent} from "../../shared/component/sidemenu/sidemenu.component";
import {TopHeaderComponent} from "../../shared/component/top-header/top-header.component";
import {ChatBoxComponent} from "../../shared/component/chat-box/chat-box.component";
import {ClaimsModule} from "./claims/claims.module";
import { SettingComponent } from './setting/setting.component';
import {LoaderComponent} from "../../shared/component/loader/loader.component";
import {TranslateModule} from "@ngx-translate/core";
import { ReportComponent } from './report/report.component';
import { SupportComponent } from './support/support.component';


@NgModule({
    declarations: [
        SecureComponent,
        SidemenuComponent,
        TopHeaderComponent,
        ChatBoxComponent,
        SettingComponent,
        ReportComponent,
        
    ],
    exports: [
    ],
    imports: [
        CommonModule,
        SecureRoutingModule,
        FormsModule,
        ReactiveFormsModule,
        NgxDropzoneModule,
        AngularMultiSelectModule,
        TranslateModule,
        ClaimsModule

    ]
})
export class SecureModule {
}
