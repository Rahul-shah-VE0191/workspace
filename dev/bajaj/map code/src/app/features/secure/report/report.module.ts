import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {AngularMultiSelectModule} from "angular2-multiselect-dropdown";
import {NgxDropzoneModule} from "ngx-dropzone";
import {TranslateModule} from "@ngx-translate/core";
import {ReportRoutingModule} from "./report-routing.module";
import { ProcessingReportComponent } from './processing-report/processing-report.component';
import {ClaimsModule} from "../claims/claims.module";
import {MatFormField, MatSuffix} from "@angular/material/form-field";
import {MatOption} from "@angular/material/core";
import {MatSelect, MatSelectTrigger} from "@angular/material/select";
import { ResponseLogReportComponent } from './response-log-report/response-log-report.component';
import {
    MatDatepickerToggle,
    MatDateRangeInput,
    MatDateRangePicker,
    MatEndDate,
    MatStartDate
} from "@angular/material/datepicker";
import { BusinessReportComponent } from './business-report/business-report.component';
import { TariffLineItemComponent } from './tariff-line-item/tariff-line-item.component';
import { TariffTestingComponent } from './tariff-testing/tariff-testing.component';
import { ClaimReportComponent } from './claim-report/claim-report.component';
import { StageWiseClaimReportComponent } from './stage-wise-claim-report/stage-wise-claim-report.component';


@NgModule({
    declarations: [

    
    ProcessingReportComponent,
            ResponseLogReportComponent,
            BusinessReportComponent,
            TariffLineItemComponent,
            TariffTestingComponent,
            ClaimReportComponent,
            StageWiseClaimReportComponent
  ],
    imports: [
        CommonModule,
        ReportRoutingModule,
        FormsModule,
        ReactiveFormsModule,
        AngularMultiSelectModule,
        NgxDropzoneModule,
        TranslateModule,
        ClaimsModule,
        MatFormField,
        MatOption,
        MatSelect,
        MatSelectTrigger,
        MatDateRangeInput,
        MatDateRangePicker,
        MatDatepickerToggle,
        MatEndDate,
        MatStartDate,
        MatSuffix

    ]
})
export class ReportModule {
}
