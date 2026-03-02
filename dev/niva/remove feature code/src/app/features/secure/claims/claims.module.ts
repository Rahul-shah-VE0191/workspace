import { NgModule } from '@angular/core';
import { CommonModule, DATE_PIPE_DEFAULT_OPTIONS } from '@angular/common';
import { ClaimsRoutingModule } from './claims-routing.module';
import { ClaimsComponent } from './claims.component';
import { SecureRoutingModule } from "../secure-routing.module";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { AngularMultiSelectModule } from "angular2-multiselect-dropdown";
import { NgxDropzoneModule } from "ngx-dropzone";
import { TableComponent } from "../../../shared/component/table/table.component";
import { MatTooltip } from "@angular/material/tooltip";
import { CdkCopyToClipboard } from "@angular/cdk/clipboard";
import { MatPaginator, MatPaginatorModule } from "@angular/material/paginator";
import {
    MatCell,
    MatCellDef,
    MatColumnDef,
    MatHeaderCell,
    MatHeaderCellDef,
    MatHeaderRow,
    MatHeaderRowDef,
    MatRow,
    MatTable, MatTableModule
} from "@angular/material/table";
import { AdvancedSearchComponent } from './advanced-search/advanced-search.component';
import { MatError, MatFormField, MatFormFieldModule } from "@angular/material/form-field";
import {
    MatDatepickerModule,
    MatDatepickerToggle,
    MatDateRangeInput,
    MatDateRangePicker
} from "@angular/material/datepicker";
import { TimeLineComponent } from "../../../shared/component/time-line/time-line.component";
import { MatSort, MatSortModule } from "@angular/material/sort";
import { MatNativeDateModule, MatOption } from "@angular/material/core";
import { MatInputModule } from "@angular/material/input";
import { TranslateModule } from "@ngx-translate/core";
import { MatSelect, MatSelectTrigger } from "@angular/material/select";
import { ClaimSummaryComponent } from './claim-summary/claim-summary.component';
import { BillsComponent } from './bills/bills.component';
import { ClaimDetailsComponent } from './claim-details/claim-details.component';
import { TariffComponentNew } from './tariff-new/tariff.component';
import { MedicalAdmissibilityComponent } from './medical-admissibility/medical-admissibility.component';
import { PolicyRulesComponent } from './policy-rules/policy-rules.component';
import { ClaimDocumentsComponent } from './claim-documents/claim-documents.component';
import { CreateClaimComponent } from './create-claim/create-claim.component';
import { EditTariffComponent } from './edit-tariff/edit-tariff.component';
import { ChangeDecisionComponent } from './change-decision/change-decision.component';
import { PushToMaximusComponent } from './push-to-maximus/push-to-maximus.component';
import { TimeFormatPipe } from "../../../core/class/time-format.pipe";
import { RemoveUnderscorePipe } from "../../../core/class/RemoveUnderscore.pipe";
import { CompareTariffComponent } from './compare-tariff/compare-tariff.component';
import { PdfViewComponent } from './pdf-view/pdf-view.component';
import { NotificationComponent } from './notification/notification.component';
import { PdfComponent } from './pdf-annotation/pdf.component';
import { MaxAmountDirective } from '../../../core/directive/max-amount.directive';
import { EditableTableComponent } from '../../../shared/component/editable-table/editable-table.component';
import { ToggleSwitchComponent } from '../../../shared/component/toggle-switch/toggle-switch.component';
import { TariffComponentOld } from './tariff-old/tariff.component';
import { ModalPopupComponent } from '../../../shared/modals/modal-popup/modal-popup.component';
import { ConfirmModalComponent } from '../../../shared/modals/confirm-modal/confirm-modal.component';
import { ModalWarnComponent } from '../../../shared/modals/modal-warn/modal-warn.component';
import { MedicalRulesComponent } from '../../../shared/modals/medical-rules/medical-rules.component';
import { NgSelectComponent } from '@ng-select/ng-select';
import { VtCalculatorComponent } from '../../../shared/component/vt-calculator/vt-calculator.component';
import { AgGridModule } from 'ag-grid-angular';
import { VtExcelComponent } from '../../../shared/component/vt-excel/vt-excel.component';
import { VtBlankExcelComponent } from '../../../shared/component/vt-blank-excel/vt-blank-excel.component';

@NgModule({
    declarations: [
        ClaimsComponent,
        TableComponent,
        AdvancedSearchComponent,
        TimeLineComponent,
        ClaimSummaryComponent,
        BillsComponent,
        ClaimDetailsComponent,
        TariffComponentNew,
        TariffComponentOld,
        MedicalAdmissibilityComponent,
        PolicyRulesComponent,
        ClaimDocumentsComponent,
        CreateClaimComponent,
        EditTariffComponent,
        ChangeDecisionComponent,
        PushToMaximusComponent,
        TimeFormatPipe,
        RemoveUnderscorePipe,
        CompareTariffComponent,
        PdfViewComponent,
        NotificationComponent,
        PdfComponent,
        MaxAmountDirective,
        EditableTableComponent,
        ToggleSwitchComponent,
        ModalPopupComponent,
        ConfirmModalComponent,
        ModalWarnComponent,
        MedicalRulesComponent,
        VtCalculatorComponent,
        VtExcelComponent,
        VtBlankExcelComponent
      
    ],
    imports: [
        CommonModule,
        ClaimsRoutingModule,
        SecureRoutingModule,
        FormsModule,
        ReactiveFormsModule,
        AngularMultiSelectModule,
        NgxDropzoneModule,
        MatTooltip,
        CdkCopyToClipboard,
        MatPaginator,
        MatCell,
        MatCellDef,
        MatColumnDef,
        MatHeaderCell,
        MatHeaderRow,
        MatPaginator,
        MatRow,
        MatTable,
        MatSortModule,
        MatTooltip,
        CdkCopyToClipboard,
        MatHeaderCellDef,
        MatHeaderRowDef,
        MatFormField,
        MatDateRangeInput,
        MatDatepickerToggle,
        MatDatepickerModule,
        MatNativeDateModule,
        MatDateRangePicker,
        MatFormFieldModule,
        MatInputModule,
        MatError,
        MatTableModule,
        MatPaginatorModule,
        MatSort,
        TranslateModule,
        MatSelect,
        MatOption,
        MatSelectTrigger,
        NgSelectComponent,
        AgGridModule
    ],
    exports: [
        TableComponent,
        NotificationComponent,
        VtBlankExcelComponent
    ],
    providers: [{
        provide: DATE_PIPE_DEFAULT_OPTIONS,
        useValue: { dateFormat: "mediumDate" }
    }]
})
export class ClaimsModule {
}
