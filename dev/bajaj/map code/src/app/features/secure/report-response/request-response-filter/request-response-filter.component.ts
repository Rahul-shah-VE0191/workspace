import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-request-response-filter',
  templateUrl: './request-response-filter.component.html',
  styleUrl: './request-response-filter.component.css'
})
export class RequestResponseFilterComponent {
  @Output() search = new EventEmitter<any>();

  listEntities = [
    { "label": "BILL_TARIFF", "value": "bill_and_tariff" },
    { "label": "TARIFF", "value": "tariff" },
    { "label": "PML", "value": "pml" },
    { "label": "VNeuron", "value": "vneuron" },
    { "label": "INSURER_SAVE_CLAIM", "value": "insurer_save_claim" },
    { "label": "INSURER_CREATE_REQUEST", "value": "insurer_create_request" },
    { "label": "POLICY_DATA", "value": "policy_data" },
    { "label": "CLAIM_DATA", "value": "claim_data" },
    { "label": "CLAIM_HISTORY", "value": "claim_history" },
    { "label": "INSURER_CLAIM_DATA", "value": "insurer_claim_data" },
    { "label": "INITIAL_UPDATE", "value": "INITIAL_UPDATE" },
    { "label": "PML_EDIT", "value": "PML_EDIT" },
    { "label": "MARKED_FAILED", "value": "MARKED_FAILED" },
    { "label": "MARK_REVERT_AND_FINAL", "value": "MARK_REVERT_AND_FINAL" }, 
    { "label": "ILM_AUDIT", "value": "ILM_AUDIT" },
    { "label": "TARIFF_UPDATE", "value": "TARIFF_UPDATE" }
  ];

  form = {
    entity: 'BILL_TARIFF',
    claimPortalId: '',
    fetchHistory: false,
  };

  onSearch() {
    if (this.form.entity && this.form.claimPortalId) {
      this.search.emit(this.form);
    } else {

    }

  }
}
