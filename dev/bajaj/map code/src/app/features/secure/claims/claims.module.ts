import { NgModule } from '@angular/core';
import { CommonModule, DATE_PIPE_DEFAULT_OPTIONS, } from '@angular/common';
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
import { TariffComponent } from './tariff/tariff.component';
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
import { CreatingClaimComponent } from '../../../shared/modals/creating-claim/creating-claim.component';
import { ModalPopupComponent } from '../../../shared/modals/modal-popup/modal-popup.component';
import { ReAssignmentComponent } from '../../../shared/modals/re-assignment/re-assignment.component';
import { EditableTableComponent } from '../../../shared/component/editable-table/editable-table.component';
import { ReAssigmentViewComponent } from '../../../shared/modals/re-assigment-view/re-assigment-view.component';
import { ModalWarnComponent } from '../../../shared/modals/modal-warn/modal-warn.component';
import { ToggleSwitchComponent } from '../../../shared/component/toggle-switch/toggle-switch.component';
import { ConfirmModalComponent } from '../../../shared/modals/confirm-modal/confirm-modal.component';
import { NgSelectModule, NgOption } from '@ng-select/ng-select';
import { TruncateTooltipPipe } from '../../../core/pipe/truncateTooltip/truncate-tooltip.pipe';
import { JsonSearchComponent } from '../../../shared/component/json-search/json-search.component';
import { ClaimDetailErrorScreenComponent } from '../../../shared/component/claim-detail-error-screen/claim-detail-error-screen.component';
import { HealthInsuranceClaimFormComponent } from './health-insurance-claim-form/health-insurance-claim-form.component';
import { DynamicFormComponent } from '../../../shared/component/dynamic-form/dynamic-form.component';
import { MultipleSelectorComponent } from '../../../shared/component/multiple-selector/multiple-selector.component';
import { ClaimDetailsSummeryComponent } from './claim-details-summery/claim-details-summery.component';
import { AmountToWordsPipe } from '../../../core/class/amountToWords/amount-to-words.pipe';
import { InsurerCodeComponent } from '../../../shared/modals/insurer-code/insurer-code.component';
import { VtNgSelectComponent } from '../../../shared/component/vt-ng-select/vt-ng-select.component';
import { VtDatePickerComponent } from '../../../shared/component/vt-date-picker/vt-date-picker.component';
import { MedicalRulesComponent } from '../../../shared/modals/medical-rules/medical-rules.component';
import { FailUserComponent } from './fail-user/fail-user.component';
import { TruncateDecimalPipe } from '../../../core/class/truncateDecimal/truncate-decimal.pipe';
import { CloserReasonComponent } from './closer-reason/closer-reason.component';
import { UpdateRoomtypeComponent } from './update-roomtype/update-roomtype.component';



@NgModule({
    declarations: [
        ClaimsComponent,
        TableComponent,
        AdvancedSearchComponent,
        TimeLineComponent,
        ClaimSummaryComponent,
        BillsComponent,
        ClaimDetailsComponent,
        TariffComponent,
        MedicalAdmissibilityComponent,
        PolicyRulesComponent,
        ClaimDocumentsComponent,
        CreateClaimComponent,
        EditTariffComponent,
        ChangeDecisionComponent,
        PushToMaximusComponent,
        TimeFormatPipe,
        TruncateTooltipPipe,
        RemoveUnderscorePipe,
        CompareTariffComponent,
        PdfViewComponent,
        NotificationComponent,
        PdfComponent,
        MaxAmountDirective,
        ModalPopupComponent,
        CreatingClaimComponent,
        ReAssignmentComponent,
        EditableTableComponent,
        ReAssigmentViewComponent,
        ModalWarnComponent,
        ToggleSwitchComponent,
        ConfirmModalComponent,
        JsonSearchComponent,
        ClaimDetailErrorScreenComponent,
        HealthInsuranceClaimFormComponent,
        DynamicFormComponent,
        MultipleSelectorComponent,
        ClaimDetailsSummeryComponent,
        AmountToWordsPipe,
         InsurerCodeComponent,
         VtNgSelectComponent,
         VtDatePickerComponent,
         MedicalRulesComponent,
         FailUserComponent,
         TruncateDecimalPipe,
         CloserReasonComponent,
         UpdateRoomtypeComponent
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
        NgSelectModule,
    ],
    exports: [
        TableComponent,
        NotificationComponent
    ],
    providers: [{
        provide: DATE_PIPE_DEFAULT_OPTIONS,
        useValue: { dateFormat: "mediumDate" }
    }]
})
export class ClaimsModule {
}
