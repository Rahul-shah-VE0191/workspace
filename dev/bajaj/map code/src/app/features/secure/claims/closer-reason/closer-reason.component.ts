import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ShareClaimdataService } from '../../../../core/services/claim/share-claimdata.service';
import { AlertService } from '../../../../core/services/alert.service';
import { LoaderService } from '../../../../core/services/loader.service';
import { ClaimDetailsService } from '../../../../core/services/claim-details.service';
import { Subject, takeUntil } from 'rxjs';
import { DataService } from '../../../../core/services/claimDetails-Service';
import { RestAPIResponse } from '../../../../core/models/response/rest-api-response';
interface FieldDefinition {
  fieldName: string;
  label: string;
  type: string;
  mandatory: boolean;
  possibleAnswers?: { label: string; value: string }[];
  validPattern?: string;
  infoText?: string;
  sectionName: string;
}
@Component({
  selector: 'app-closer-reason',
  templateUrl: './closer-reason.component.html',
  styleUrl: './closer-reason.component.css'
})
export class CloserReasonComponent implements OnInit {
  @Input() toShowFromSection: boolean = false;
  @Input() isChangesDecisonFromValid: boolean = true;
  @Output() submitForm = new EventEmitter<any>();
  formGroup!: FormGroup;
  fieldDefinitions: { [key: string]: FieldDefinition } = {};
  sections: { [key: string]: FieldDefinition[] } = {};
  isExistMedicalData :any
  private ngUnsubscribe = new Subject<void>();
  constructor(private fb: FormBuilder,
    private dataService: DataService,
    private loaderService: LoaderService, private alertService: AlertService,
    private claimDetailservice: ClaimDetailsService,
    public shareClaimdataService: ShareClaimdataService) { }

  ngOnInit(): void {
    this.initializeFieldDefinitions();
    this.groupFieldsBySection();
    this.createForm();
    this.setupConditionalLogic();
   this.isExistMedicalData= this.dataService?.claimData().claimReviewData ;
   
  }

  initializeFieldDefinitions(): void {
    const fieldsToExtract = [
      'closerReason',
      'reasonofRejectionofclaim',
      'otherReasonofClaimRejection',
      'groundofFraudRejection'
    ];

    const filteredFormData = this.filterMasterDataFields(this.shareClaimdataService.reviewData, fieldsToExtract);
    this.fieldDefinitions = filteredFormData;
  }


  filterMasterDataFields(masterDataObj: any, fieldsToFilter: any) {
    const filteredData: any = {};

    fieldsToFilter.forEach((fieldName: any) => {
      if (masterDataObj.hasOwnProperty(fieldName)) {
        filteredData[fieldName] = masterDataObj[fieldName];
      }
    });

    return filteredData;
  }

  groupFieldsBySection(): void {
    Object.values(this.fieldDefinitions).forEach(field => {
      if (!this.sections[field.sectionName]) {
        this.sections[field.sectionName] = [];
      }
      this.sections[field.sectionName].push(field);
    });
  }

  createForm(): void {
    const group: any = {};

    Object.values(this.fieldDefinitions).forEach(field => {
      const validators = field.mandatory ? [Validators.required] : [];

      if (field.validPattern) {
        validators.push(Validators.pattern(field.validPattern));
      }

      group[field.fieldName] = ['', validators];
    });

    this.formGroup = this.fb.group(group);
  }

  setupConditionalLogic(): void {
    // Watch closerReason changes
    this.formGroup.get('closerReason')?.valueChanges.subscribe(value => {
      const reasonControl = this.formGroup.get('reasonofRejectionofclaim');

      if (value === 'Repudiation') {
        reasonControl?.setValidators([Validators.required]);
        this.fieldDefinitions['reasonofRejectionofclaim'].mandatory = true;
      } else {
        reasonControl?.clearValidators();
        reasonControl?.setValue('');
        this.fieldDefinitions['reasonofRejectionofclaim'].mandatory = false;

        // Also clear dependent fields
        this.formGroup.get('groundofFraudRejection')?.clearValidators();
        this.formGroup.get('groundofFraudRejection')?.setValue('');
        this.formGroup.get('otherReasonofClaimRejection')?.clearValidators();
        this.formGroup.get('otherReasonofClaimRejection')?.setValue('');

        this.fieldDefinitions['groundofFraudRejection'].mandatory = false;
        this.fieldDefinitions['otherReasonofClaimRejection'].mandatory = false;
      }

      reasonControl?.updateValueAndValidity();
      this.formGroup.get('groundofFraudRejection')?.updateValueAndValidity();
      this.formGroup.get('otherReasonofClaimRejection')?.updateValueAndValidity();
    });

    // Watch reasonofRejectionofclaim changes
    this.formGroup.get('reasonofRejectionofclaim')?.valueChanges.subscribe(value => {
      const fraudControl = this.formGroup.get('groundofFraudRejection');
      const otherControl = this.formGroup.get('otherReasonofClaimRejection');

      // Clear all first
      fraudControl?.clearValidators();
      fraudControl?.setValue('');
      otherControl?.clearValidators();
      otherControl?.setValue('');
      this.fieldDefinitions['groundofFraudRejection'].mandatory = false;
      this.fieldDefinitions['otherReasonofClaimRejection'].mandatory = false;

      // Set conditional validators
      if (value === 'Fraud') {
        fraudControl?.setValidators([Validators.required]);
        this.fieldDefinitions['groundofFraudRejection'].mandatory = true;
      } else if (value === 'Other reason' || value === 'Policy terms condition') {
        otherControl?.setValidators([Validators.required]);
        this.fieldDefinitions['otherReasonofClaimRejection'].mandatory = true;
      }

      fraudControl?.updateValueAndValidity();
      otherControl?.updateValueAndValidity();
    });
  }

  isFieldVisible(fieldName: string): boolean {
    const closerReason = this.formGroup.get('closerReason')?.value;
    const rejectionReason = this.formGroup.get('reasonofRejectionofclaim')?.value;

    if (fieldName === 'reasonofRejectionofclaim') {
      return closerReason === 'Repudiation';
    }

    if (fieldName === 'groundofFraudRejection') {
      return closerReason === 'Repudiation' && rejectionReason === 'Fraud';
    }

    if (fieldName === 'otherReasonofClaimRejection') {
      return closerReason === 'Repudiation' &&
        (rejectionReason === 'Other reason' || rejectionReason === 'Policy terms condition');
    }

    return true;
  }

  isFieldMandatory(field: FieldDefinition): boolean {
    return field.mandatory;
  }

  hasError(fieldName: string): boolean {
    const control = this.formGroup.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(fieldName: string): string {
    const control = this.formGroup.get(fieldName);
    if (control?.hasError('required')) {
      return `${this.fieldDefinitions[fieldName].label} is required`;
    }
    if (control?.hasError('pattern')) {
      return `Invalid format for ${this.fieldDefinitions[fieldName].label}`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.toShowFromSection) {
      if (this.formGroup.valid) {
        console.log('Form Data:', this.formGroup.value);
        this.callToAPI()
      } else {
        Object.keys(this.formGroup.controls).forEach(key => {
          this.formGroup.get(key)?.markAsTouched();
        });

      }
    }

    this.submitForm.emit(this.formGroup.value);
  }

  onReset(): void {
    this.formGroup.reset();
  }

  getSectionNames(): string[] {
    return Object.keys(this.sections);
  }

  getFieldsForSection(sectionName: string): FieldDefinition[] {
    return this.sections[sectionName] || [];
  }

  callToAPI(): void {
    const requestpayload = this.updateMasterDataWithFormValues(this.formGroup.value, this.isExistMedicalData ? this.isExistMedicalData:  this.shareClaimdataService.reviewData);
    this.submitClaimDataFrom(requestpayload);
  }

  updateMasterDataWithFormValues(formValues: any, masterData: any) {
    const updatedMasterData = { ...masterData };

    Object.keys(formValues).forEach(key => {
      if (updatedMasterData[key]) {
        const value = formValues[key];

        // If masterData field already has an 'answers' array
        if (Array.isArray(updatedMasterData[key].answers)) {
          updatedMasterData[key].answers = [value];
        } else {
          // If not, add it
          updatedMasterData[key].answers = [value];
        }
      }
    });

    return updatedMasterData;
  }


      submitClaimDataFrom($event: any) {
        const requestPayload = $event
        this.loaderService.show('Claim Submitting Form...');
        this.claimDetailservice.saveReviewData(requestPayload, this.dataService.claimData().intimationNumber ).pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {                  
                        this.alertService.success('Claim Submitted Successfully', this.alertService.options);
                       
                                            
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                    }
                },
                error: (error: any) => {
                    this.alertService.error(error, this.alertService.options);
                    console.error('API Error:', error);
                },
                complete: () => {
                    this.loaderService.hide();
                    
                }
            });

    }


  ngOnDestroy(): void {
    this.formGroup.reset();
  }
}