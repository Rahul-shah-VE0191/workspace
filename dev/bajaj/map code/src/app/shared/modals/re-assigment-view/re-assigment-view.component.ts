import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { APP_CONSTANT } from '../../../core/constants/app-contants';
import { AuthService } from '../../../core/services/auth.service';
interface ReassignmentReason {
  reassignment_reason: string;
  remark: string;
}

interface ReassignmentSection {
  reassigned_rows: number[];
  reasons: ReassignmentReason[];
}

interface ClaimInfo {
  claim_intimation_number: string;
  claim_txn_Id: number;
  bill_re_assignments: ReassignmentSection;
  tariff_re_assignments: ReassignmentSection;
  vneuron_re_assignment: ReassignmentSection;
  pml_re_assignment: ReassignmentSection;
}
@Component({
  selector: 'app-re-assigment-view',
  templateUrl: './re-assigment-view.component.html',
  styleUrl: './re-assigment-view.component.css'
})
export class ReAssigmentViewComponent implements OnInit {
  APP_CONSTANT = APP_CONSTANT;
  @Input() claimInfo!: any;
  isReAassignData: boolean = false;
  @Input() isShowResolveBtn: any
  ngOnInit(): void {
   // this.isReAassignData = localStorage.getItem('reAssignmentData') !== null;
    
  }

  // Emit events to parent when buttons are clicked
  @Output() submitReassignment = new EventEmitter<any>();
  @Output() resolveReassignment = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  constructor(public authService: AuthService,) {

  }

  formatReason(reason: string): string {
    return reason
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  trackByIndex(index: number): number {
    return index;
  }

  onSubmit() {
    // send current claimInfo back to parent
    this.submitReassignment.emit(this.claimInfo);
    setTimeout(() => {
       this.cancel.emit();
    }, 100);
  }

  onCancel() {
    this.cancel.emit();
  }

  onResolveReassignment() {
    this.resolveReassignment.emit(this.claimInfo);
  }
}
