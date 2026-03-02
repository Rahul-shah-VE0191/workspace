import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {ClaimsComponent} from './claims.component';
import {ClaimDetailsComponent} from "./claim-details/claim-details.component";
import {CreateClaimComponent} from "./create-claim/create-claim.component";
import { VtBlankExcelComponent } from '../../../shared/component/vt-blank-excel/vt-blank-excel.component';

const routes: Routes = [
    {
        path: '',
        component: ClaimsComponent,
    }, {
        path: 'claim-details/:claimId',
        component: ClaimDetailsComponent
    },
    {
        path: 'create-claim',
        component: CreateClaimComponent,
    },
    // {
    //     path: 'excel-blank',
    //     component: VtBlankExcelComponent,
    // }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class ClaimsRoutingModule {
}
