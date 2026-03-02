import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ClaimDetailsService } from '../../../core/services/claim-details.service';
import { AlertService } from '../../../core/services/alert.service';
import { LoaderService } from '../../../core/services/loader.service';

@Component({
  selector: 'app-insurer-code',
  templateUrl: './insurer-code.component.html',
  styleUrls: ['./insurer-code.component.css']
})
export class InsurerCodeComponent implements OnInit {
  @Input() procedureNames: any[] = [];
  @Input() icdCodes: any[] = [];
  @Input() hospitalCode: any;
  @Input() claimDetails: any;
  @Output() submitForm = new EventEmitter<any>();
  @Output() cancelModal = new EventEmitter<void>();
  private ngUnsubscribe = new Subject<void>();
  @Output() submitinsurerCodeData = new EventEmitter<any>();
  procedureForm!: FormGroup;
  procedureLevels: any = {
    "1": "Primary",
    "2": "Secondary",
    "3": "Tertiary",
    "4": "Quaternary"
  };

 
 constructor(private fb: FormBuilder,
    private loaderService: LoaderService,
    private alertService: AlertService,


    private claimDetailService: ClaimDetailsService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm(): void {
    this.procedureForm = this.fb.group({
      procedures: this.fb.array([this.createProcedureGroup()], [this.uniqueProcedureValidator])
    });

    this.claimDetailService.getAllProceduresJson().pipe(takeUntil(this.ngUnsubscribe)).subscribe(
      {
        next: (response) => {
          const procedureJsonData = JSON.parse(response.procedures);
          this.procedureNames = procedureJsonData;         
        },
        error: (error) => {
          this.alertService.error('Failed to load procedure names.');
        }
      }
    );
    // this.proceduresArray.controls.forEach((group, index) => {
    //   group.valueChanges.subscribe(value => {
    //     console.log('Value changed:', value);
    //     this.onProcedureSelected(value?.procedureName);
    //   });
    // });

    // this.createProcedureGroup();
    // this.proceduresArray.valueChanges.subscribe(value => {
    //   console.log('Procedures array changed:', value)

    // });

    if (this.claimDetails?.claimProcedureDetails) {    
      this.patchExistingValues(this.claimDetails?.claimProcedureDetails)
    }
  }

  createProcedureGroup(): FormGroup {
    return this.fb.group({
      procedureName: ['', Validators.required],
      icdCode: ['', Validators.required]
    });
  }

  get proceduresArray(): FormArray {
    return this.procedureForm.get('procedures') as FormArray;
  }

  // Custom validator to ensure unique procedure names
  uniqueProcedureValidator(control: AbstractControl): ValidationErrors | null {
    const formArray = control as FormArray;
    const procedureNames: string[] = [];
    const duplicates: number[] = [];

    formArray.controls.forEach((group, index) => {
      const procedureName = group.get('procedureName')?.value;
      if (procedureName && procedureNames.includes(procedureName)) {
        duplicates.push(index);
      } else if (procedureName) {
        procedureNames.push(procedureName);
      }
    });

    if (duplicates.length > 0) {
      return { duplicateProcedures: duplicates };
    }

    return null;
  }

  addProcedure(): void {
    // Check if the last procedure group is valid before adding a new one
    const lastIndex = this.proceduresArray.length - 1;
    const lastGroup = this.proceduresArray.at(lastIndex);

    if (lastGroup && lastGroup.valid) {
      this.proceduresArray.push(this.createProcedureGroup());
    } else {
      // Mark the last group as touched to show validation errors
      lastGroup?.markAllAsTouched();
    }
  }

  removeProcedure(index: number): void {
    if (this.proceduresArray.length > 1) {
      this.proceduresArray.removeAt(index);
    }
  }

  // Get available procedure names for a specific index (excluding already selected ones)
  getAvailableProcedureNames(currentIndex: number): any[] {
    const selectedProcedures = new Set<string>();

    // Collect all selected procedure names except for the current index
    this.proceduresArray.controls.forEach((control, index) => {
      if (index !== currentIndex) {
        const selectedValue = control.get('procedureName')?.value;
        if (selectedValue) {
          selectedProcedures.add(selectedValue);
        }
      }
    });

    // Filter out already selected procedures
    return this.procedureNames.filter(procedure =>
      !selectedProcedures.has(procedure.value)
    );
  }

  // Get ICD codes filtered by selected procedure (if your data has procedure-specific ICD codes)
  getFilteredIcdCodes(procedureValue: string): any[] {
    // If your ICD codes are procedure-specific, filter them here
    // For now, returning all ICD codes
    return this.icdCodes;
  }

  // Check if a procedure name is duplicated
  isProcedureDuplicated(index: number): boolean {
    const errors = this.proceduresArray.errors;
    return errors?.['duplicateProcedures']?.includes(index) || false;
  }

  // Check if a specific field in a procedure group is invalid
  isFieldInvalid(index: number, fieldName: string): boolean {
    const control = this.proceduresArray.at(index).get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  // Get error message for a specific field
  getFieldError(index: number, fieldName: string): string {
    const control = this.proceduresArray.at(index).get(fieldName);
    if (control?.errors && (control.dirty || control.touched)) {
      if (control.errors['required']) {
        return `${fieldName === 'procedureName' ? 'Procedure Name' : 'ICD Code'} is required`;
      }
    }

    if (fieldName === 'procedureName' && this.isProcedureDuplicated(index)) {
      return 'This procedure name has already been selected';
    }

    return '';
  }

  onSubmit(): void {
    if (this.procedureForm.valid) {
      const proceduresWithLevels = this.proceduresArray.value.map((res: any, index: any) => {
        return {
          ...res,
          procedureLevel: index + 1
        };
      });
      const formData = {
        procedures: proceduresWithLevels
      };
      this.submitForm.emit(formData);
      this.submitinsurerCodeData.emit(formData);
    } else {
      // Mark all controls as touched to show validation errors
      this.proceduresArray.controls.forEach(group => {
        group.markAllAsTouched();
      });
    }
  }

  onCancel(): void {
    this.cancelModal.emit();
  }

  // Reset form to initial state
  resetForm(): void {
    this.proceduresArray.clear();
    this.proceduresArray.push(this.createProcedureGroup());
  }

  // Check if add button should be disabled
  isAddButtonDisabled(): boolean {
    const lastGroup = this.proceduresArray.at(this.proceduresArray.length - 1);
    return !lastGroup || lastGroup.invalid || this.proceduresArray.length >= this.procedureNames.length;
  }

  // Handle procedure name change
  onProcedureNameChange(index: number, value: any): void {
    this.onProcedureSelected(value, index)
  }


  onProcedureSelected(prc: any, index: number) {
    this.claimDetailService.getProcedureIllnessesJson(prc).pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => {
      const procIllnessJsonData = JSON.parse(response.prc_illnesses);    
      const illnessOptions = procIllnessJsonData[prc].map((item: any) => {
        return {
          value: item.icd_code,
          label: `${item.name} - ${item.icd_code}`,
        };
      });
      this.icdCodes[index] = illnessOptions;
    });
  }


patchExistingValues(data: any[]): void {
  this.proceduresArray.clear();

  data.forEach((item: any, index: number) => {
    // Create group with placeholders
    const group = this.fb.group({
      procedureName: [item.procedureCode || '', Validators.required],
      icdCode: [item.icdCode || '', Validators.required],
      procedureCode: [item?.pcs_code || '']
    });

    this.proceduresArray.push(group);

    // Call the same API logic as in user selection
    this.claimDetailService
      .getProcedureIllnessesJson(item.procedureCode)
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe((response: any) => {
        const procIllnessJsonData = JSON.parse(response.prc_illnesses);

        const illnessOptions = procIllnessJsonData[item.procedureCode].map(
          (illness: any) => ({
            value: illness.icd_code,
            label: `${illness.name} - ${illness.icd_code}`,
          })
        );

        // Set dropdown options for this index
        this.icdCodes[index] = illnessOptions;

        // After options are ready, patch the icdCode value correctly
        const matchingIcd = illnessOptions.find(
          (opt:any) => opt.value === item.icdCode
        );

        if (matchingIcd) {
          group.get('icdCode')?.setValue(matchingIcd.value);
        } else {
          group.get('icdCode')?.reset();
        }
      });
  });
}


getProcedureCode(value:string): string { 
  return this.procedureNames.find(prc => prc.value === value)?.pcs_code || '';
}

}