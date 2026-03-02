import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {ReportComponent} from "./report.component";
import {ProcessingReportComponent} from "./processing-report/processing-report.component";
import {ResponseLogReportComponent} from "./response-log-report/response-log-report.component";
import {BusinessReportComponent} from "./business-report/business-report.component";
import {TariffComponent} from "../claims/tariff/tariff.component";
import {TariffLineItemComponent} from "./tariff-line-item/tariff-line-item.component";
import {TariffTestingComponent} from "./tariff-testing/tariff-testing.component";
import {StageWiseClaimReportComponent} from "./stage-wise-claim-report/stage-wise-claim-report.component";
import {ClaimReportComponent} from "./claim-report/claim-report.component";

const routes: Routes = [
    {
        path: '',
        component: ReportComponent,
        children: [
            {
                path: '',
                component: ProcessingReportComponent
            },
            {
                path: 'processing-report',
                component: ProcessingReportComponent
            },
            {
                path: 'response-log-report',
                component: ResponseLogReportComponent
            },
            {
                path: 'business-report',
                component: BusinessReportComponent
            },
            {
                path: 'tariff-testing',
                component: TariffTestingComponent
            },
            {
                path: 'tariff-line-report',
                component: TariffLineItemComponent
            },
            {
                path: 'claim-report',
                component: ClaimReportComponent
            },
            {
                path: 'stage-wise-report',
                component: StageWiseClaimReportComponent
            },

        ]

    }]

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class ReportRoutingModule {
}
