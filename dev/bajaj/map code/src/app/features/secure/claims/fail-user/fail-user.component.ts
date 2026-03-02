import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil, distinctUntilChanged } from 'rxjs';
import { DataService } from '../../../../core/services/claimDetails-Service';
import { ClaimDetailsService } from '../../../../core/services/claim-details.service';
import { AlertService } from '../../../../core/services/alert.service';

@Component({
  selector: 'app-fail-user',
  templateUrl: './fail-user.component.html',
  styleUrl: './fail-user.component.css'
})
export class FailUserComponent implements OnInit, OnDestroy {
  private ngUnsubscribe = new Subject<void>();
  @Output() closedModal = new EventEmitter<any>();
  @Input() failUserPopUp: boolean = false;
  isShowOtherReason = false;
  claimDetailsList: any;
  isShowfailConfirm: boolean = false;
  modalConfig: any = {
    title: "Marked Fail",
    message: `Are you sure you want to Fail the Claim ?`,
    confirmText: "Yes, Fail",
    cancelText: "No, Cancel",
    type: "warning",
    showCancelButton: true,
    showConfirmButton: true,
    closeOnConfirm: true,
    closeOnCancel: true,
  };
  @Output() refreshClaimDataEvent = new EventEmitter<string>();

  // Failure reason options
  failureReasons = [
    { value: 'invalid_file_format', label: 'Invalid File Format' },
    { value: 'no_documents_received', label: 'No Documents Received' },
    { value: 'other', label: 'Other' },
  ];

  failUserForm: FormGroup = new FormGroup({
    failureReason: new FormControl('', [Validators.required]),
    otherReasonText: new FormControl('', []),

  });

  constructor(
    private dataService: DataService,
    private claimDetailService: ClaimDetailsService,
    private alertService: AlertService
  ) { }

  ngOnInit(): void {
    this.dataService.getClaimDetailsData().pipe(takeUntil(this.ngUnsubscribe)).subscribe(data => {
      if (data) {
        this.claimDetailsList = data;
      }
    });

    this.subscribeValueChanges();
  }

  subscribeValueChanges(): void {
    this.failUserForm.get('failureReason')?.valueChanges
      .pipe(distinctUntilChanged(), takeUntil(this.ngUnsubscribe))
      .subscribe((value: string) => {
        this.onFailureReasonChange(value);
      });
  }

  onFailureReasonChange(reason: string): void {
    if (reason === 'other') {
      this.isShowOtherReason = true;
      this.failUserForm.get('otherReasonText')?.setValidators([Validators.required]);
    } else {
      this.isShowOtherReason = false;
      this.failUserForm.get('otherReasonText')?.clearValidators();
      this.failUserForm.patchValue({ otherReasonText: '' });
    }
    this.failUserForm.get('otherReasonText')?.updateValueAndValidity();
  }

  openFailUserPopup(): void {
    this.failUserPopUp = true;
  }

  closeFailUserPopup(): void {
    this.failUserPopUp = false;
    this.failUserForm.reset();
    this.isShowOtherReason = false;
    this.closedModal.emit();
  }

  submitFailUser(): void {
    if (this.failUserForm.invalid) {
      this.markFormGroupTouched();
      return;
    }
    const formData = this.failUserForm.value;
    const failureRequest = {
      intimationNumber: this.claimDetailsList?.intimationNumber,
      failedReason: formData.failureReason === 'other' ? formData.otherReasonText : this.getReasonLabel(formData.failureReason),
    };

    // Call API to fail the user claim
    this.claimDetailService.postFailedByUser(failureRequest)
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe({
        next: (response: any) => {
          this.closeFailUserPopup();
          this.refreshClaimDataEvent.emit();
          this.closeModalBox();
          this.alertService.success(response.message, this.alertService.options);
        },
        error: (error) => {
          this.alertService.error(error, this.alertService.options);
        }
      });
  }

  private getReasonLabel(value: string): string {
    const reason = this.failureReasons.find(r => r.value === value);
    return reason ? reason.label : '';
  }

  private markFormGroupTouched(): void {
    Object.keys(this.failUserForm.controls).forEach(key => {
      const control = this.failUserForm.get(key);
      control?.markAsTouched();
    });
  }

  // Validation helper methods
  isFieldInvalid(fieldName: string): boolean {
    const field = this.failUserForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getFieldError(fieldName: string): string {
    const field = this.failUserForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} is required`;
      }
    }
    return '';
  }

  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      'failureReason': 'Failure Reason',
      'otherReasonText': 'Other Reason',
    };
    return displayNames[fieldName] || fieldName;
  }


  closeModalBox() {
    this.isShowfailConfirm = false;
  }

  confirmClicked(type?: any) {

    if (type?.button?.text === "Confirm") {
      this.submitFailUser();
    }
    if (type?.button?.text === "Cancel") {
      this.isShowfailConfirm = false;
    }
  }

  onfail() {

    this.isShowfailConfirm = true;
  }
  ngOnDestroy(): void {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }
}
