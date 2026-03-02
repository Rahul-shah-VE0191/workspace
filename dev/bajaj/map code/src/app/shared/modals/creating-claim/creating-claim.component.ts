import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, FormArray, FormControl, ValidationErrors } from '@angular/forms';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { ClaimDetailsService } from '../../../core/services/claim-details.service';
import { DataService } from '../../../core/services/claimDetails-Service';
import { SharedService } from '../../../core/services/shared.service';
import { APP_CONSTANT } from '../../../core/constants/app-contants';
import { GlobleDataService } from '../../../core/services/globle-data/globle-data.service';

interface QuestionnaireItem {
  name: string;
  type: 'CHECKBOX' | 'DROPDOWN' | 'FREETEXT';
  possibleAnswers?: any;
  answers?: any;
  userInputs?: any;
}

@Component({
  selector: 'app-creating-claim',
  templateUrl: './creating-claim.component.html',
  styleUrl: './creating-claim.component.css',
})
export class CreatingClaimComponent implements OnInit, OnDestroy {
  @Input() hospitalCode!: string;
  @Output() submitAdjudicationData = new EventEmitter<string>();
  claimForm!: FormGroup;
  isSubmitting = false;
  private ngUnsubscribe = new Subject<void>();
  dynamicForm!: FormGroup;
  questionnaire: QuestionnaireItem[] = [];
  currentStep = 0;
  completedSteps: Set<number> = new Set();
  isAccordionOpen: boolean = false;
  isLoading: boolean = true;
  // Dropdown options
  procedureOptions: any = []
  illnessOptionsPerRow: any[] = [];
  roomTypeOptions: any = [];
  treatmentTypeOptions: any = [];
  reasonForHospitalizationOptions: any = [];
  updateQuestionnaire: any = {};
  billingTypeOptions: any = [];
  today = new Date().toISOString().split('T')[0];
  hospitalizationTypeOptions: any = APP_CONSTANT.TYPE_OF_HOSPITALIZATION_LIST;
  requestTypeOptions: any = [
    { value: 'preauth_request', label: 'Pre-Authorization Request' },
    { value: 'interim_enhancement_request', label: 'Interim Enhancement Request' },
    { value: 'final_enhancement_request', label: 'Final Enhancement Request' },
    { value: 'settlement_request', label: 'Settlement Request' },
    { value: 'query_response', label: 'Query Response' },
    { value: 'reprocess_request', label: 'Reprocess Request' },
    { value: 'reconsideration_request', label: 'Reconsideration Request' }
  ];
  masterCategoryOptions: any = [
    { value: 'Procedure Charges', label: 'Procedure Charges' },
    { value: 'Nursing', label: 'Nursing Charges' },
    { value: 'Room Rent', label: 'Room Rent' },
    { value: 'Medicines & Consumables', label: 'Medicines & Consumables' },
    { value: 'ot_charges', label: 'OT Charges' },
    { value: 'Dental Charges, Cosmetic Charges', label: 'Dental Charges, Cosmetic Charges' },
    { value: 'Food & Beverages', label: 'Food & Beverages' },
    { value: 'Cathlab Charges', label: 'Cathlab Charges' },
    { value: 'Physiotherapy', label: 'Physiotherapy' },
    { value: 'Implants & Prosthetic Charges', label: 'Implants & Prosthetic Charges' },
    { value: 'Medical Equipment', label: 'Medical Equipment' },
    { value: 'Investigation Charges', label: 'Investigation Charges' },
    { value: 'Taxes & Miscellaneous Charges', label: 'Taxes & Miscellaneous Charges' },
    { value: 'Ambulance Charges', label: 'Ambulance Charges' },
    { value: 'Doctor Fees', label: 'Doctor Fees' },
    { value: 'Blood & Blood Products', label: 'Blood & Blood Products' },
    { value: 'ICU Charges', label: 'ICU Charges' }
  ];
  months = [
    { label: 'January (01)', value: '01' },
    { label: 'February (02)', value: '02' },
    { label: 'March (03)', value: '03' },
    { label: 'April (04)', value: '04' },
    { label: 'May (05)', value: '05' },
    { label: 'June (06)', value: '06' },
    { label: 'July (07)', value: '07' },
    { label: 'August (08)', value: '08' },
    { label: 'September (09)', value: '09' },
    { label: 'October (10)', value: '10' },
    { label: 'November (11)', value: '11' },
    { label: 'December (12)', value: '12' },
  ];
  ishide: boolean = true;
  multipleOptions: any = [];
  constructor(private fb: FormBuilder,
    private sharedService: SharedService,
    private dataService: DataService,
    private globleDataService: GlobleDataService,
    private claimDetailService: ClaimDetailsService,) {
    this.dynamicForm = this.fb.group({});
    // this.updateQuestionnaire = JSON.parse(this.dataService.claimData().claimQuestionsData);
    // this.questionnaire

  }

  ngOnInit(): void {
    this.populateDropdowns();
    this.initializeForm();
    this.addPEDRow();
    this.patchValuesData();

  }

  ngOnDestroy(): void {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
    this.resetForm();
  }

  private initializeForm(): void {
    this.claimForm = this.fb.group({
      roomType: [null, []],
      treatmentType: [null, [Validators.required]],
      reasonForHospitalization: [null, [Validators.required]],
      maternityA: [null, []],
      maternityP: [null, []],
      maternityG: [null, []],
      maternityL: [null, []],
      billingType: [null, [Validators.required]],
      // requestType: [null, []],
      dateOfAdmission: [null, [Validators.required]],
      dateOfDischarge: [null, [Validators.required]],
      typeOfHospitalization: [null, [Validators.required]],
      billPresentInPreAuth: [true],
      line_items: this.fb.array([]),
      preExistingDiseases: this.fb.array([]),
      procedures: this.fb.array([])
    },
      { validators: this.dateRangeValidator.bind(this) }
    );
    this.addProcedures();

    this.claimForm.get('billPresentInPreAuth')?.valueChanges.subscribe(value => {
      if (value) {
        this.bills.clear();
      } else {
        this.addBill()
      }
    });
    if (this.dataService.claimData().dateOfAdmission) {
      this.claimForm.patchValue({ dateOfAdmission: this.formatDateOnly(this.dataService.claimData().dateOfAdmission) });
    }

    if (this.dataService.claimData().dateOfDischarge) {
      this.claimForm.patchValue({ dateOfDischarge: this.formatDateOnly(this.dataService.claimData().dateOfDischarge) });
    }
    this.changesReasonForHospitalization()

  }

  // Getter methods for easy access to form controls
  // get procedure() { return this.claimForm.get('procedure'); }
  // get illness() { return this.claimForm.get('illness'); }
  get roomType() { return this.claimForm.get('roomType'); }
  get treatmentType() { return this.claimForm.get('treatmentType'); }
  get reasonForHospitalization() { return this.claimForm.get('reasonForHospitalization'); }
  get billingType() { return this.claimForm.get('billingType'); }
  //get requestType() { return this.claimForm.get('requestType'); }


  // Error handling methods
  // getFieldError(fieldName: string): string {
  //   const field = this.claimForm.get(fieldName);
  //   if (field?.errors && field.touched) {
  //     if (field.errors['required']) {
  //       return `${this.getFieldDisplayName(fieldName)} is required`;
  //     }
  //   }
  //   return '';
  // }

  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      'roomType': 'Room Type',
      'treatmentType': 'Treatment Type',
      'reasonForHospitalization': 'Reason For Hospitalization',
      'billingType': 'Billing Type',
    };
    return displayNames[fieldName] || fieldName;
  }

  // Check if field has error
  // hasFieldError(fieldName: string): boolean {
  //   const field = this.claimForm.get(fieldName);
  //   return !!(field?.errors && field.touched);
  // }

  // // Check if field is valid
  // isFieldValid(fieldName: string): boolean {
  //   const field = this.claimForm.get(fieldName);
  //   return !!(field?.valid && field.touched);
  // }

  // a single bill group (one row of your JSON structure)
  createProcedureGroup(): FormGroup {
    return this.fb.group({
      procedure: ['', [Validators.required]],
      illness: ['', [Validators.required]]
    });
  }

  // getter for convenience
  get procedureslist(): FormArray {
    return this.claimForm.get('procedures') as FormArray;
  }


  addProcedures(): void {
    if ((this.procedureslist || []).length <= 3) {
      this.procedureslist.push(this.createProcedureGroup());
    }
  }

  removeProcedures(index: number): void {
    this.procedureslist.removeAt(index);
  }


  // a single bill group (one row of your JSON structure)
  createBillGroup(): FormGroup {
    const group = this.fb.group({
      bill_line_item: ['', [Validators.required]],
      vitraya_master_category: ['', [Validators.required]],
      rate: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      unit: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      amount: ['', [Validators.required, Validators.pattern(/^\d+$/)]]
    });

    group.get('rate')!.valueChanges.subscribe(() => this.updateAmount(group));
    group.get('unit')!.valueChanges.subscribe(() => this.updateAmount(group));
    return group;
  }

  private updateAmount(group: FormGroup): void {
    const rate = Number(group.get('rate')!.value) || 0;
    const unit = Number(group.get('unit')!.value) || 0;
    const calculated = rate * unit;

    // Patch without firing another valueChanges to avoid loops
    group.get('amount')!.setValue(calculated, { emitEvent: false });
  }

  // getter for convenience
  get bills(): FormArray {
    return this.claimForm.get('line_items') as FormArray;
  }

  addBill(): void {
    this.bills.push(this.createBillGroup());
  }

  removeBill(index: number): void {
    this.bills.removeAt(index);
  }

  get lastRowValid(): boolean {
    const lastIndex = this.bills.length - 1;
    return this.bills.at(lastIndex)?.valid;
  }

  get lastRowValidInProcedures(): boolean {
    const lastIndex = this.procedureslist.length - 1;
    return this.procedureslist.at(lastIndex)?.valid;
  }


  // Form submission
  onSubmit(): void {
    if (this.dynamicForm.valid) {
      this.isSubmitting = true;
      // Mark all fields as touched to show validation errors
      this.markAllFieldsAsTouched();
      this.markAllFieldsAsTouchedq();
      // Get form data and update power questioner value
      const formData: any = this.claimForm.value;
      formData['procedures'] = formData.procedures.map((item: any, index: number) => ({
        ...item,
        procedureLevel: index + 1
      }));
      const formdynamicFormData = this.processFormData();
      const combineFrom = { ...formData, questionnaire: formdynamicFormData };


      this.submitAdjudicationData.emit(combineFrom)
      // Simulate API call
      setTimeout(() => {
        this.isSubmitting = false;
        //this.resetForm();
      }, 2000);
    } else {
      this.scrollToFirstInvalidControl()
      this.markAllFieldsAsTouched();
    }
  }

  // Reset form
  resetForm(): void {
    this.claimForm.reset();
    this.initializeForm();
    this.isSubmitting = false;
  }

  // Mark all fields as touched to trigger validation display
  private markAllFieldsAsTouched(): void {
    Object.keys(this.claimForm.controls).forEach(key => {
      const control = this.claimForm.get(key);
      control?.markAsTouched();
    });
  }

  // Check if form is valid
  isFormValid(): boolean {
    return this.claimForm.valid;
  }

  // Populate All Form Dropdown Fields
  populateDropdowns(): void {
    this.procedureOptions = this.globleDataService.procedureNamesData;
    this.illnessOptionsPerRow = this.globleDataService.icdCodesData;
    this.claimDetailService.getadjudicationData(this.hospitalCode).pipe(takeUntil(this.ngUnsubscribe)).subscribe((data2) => {
      if (data2) {      
        const prefilledQuestionnaire = this.isQuestionnaireValid(this.questionnaire);
        this.roomTypeOptions = data2?.data?.roomType;
        this.treatmentTypeOptions = data2?.data?.treatmentType;
        this.reasonForHospitalizationOptions = data2?.data?.reasonOfHospitalization;
        this.billingTypeOptions = data2?.data?.billingType;
        this.multipleOptions = data2?.data?.illnesses;
        if(!prefilledQuestionnaire){
           this.questionnaire = data2?.data?.questionnaire;
        }      
        this.changesReasonForHospitalization()
        // this.buildForm();
      } else {
      }
      if (this.questionnaire.length > 0) {
        this.applyValidators();
        this.isLoading = false;
      } else {
        this.isLoading = true;
      }
    });
  }

  isQuestionnaireValid(questionnaire: any[]): boolean {
  if (!Array.isArray(questionnaire) || questionnaire.length === 0) {
    return false;
  }

  return questionnaire.every(q =>
    q !== null &&
    q !== undefined &&
    Array.isArray(q.userInputs) &&
    q.userInputs.length > 0
  );
}


  availableOptions(currentIndex: number) {
    const chosenValues = this.procedureslist.controls
      .map((ctrl, i) => i === currentIndex ? null : ctrl.value.procedure)
      .filter(v => !!v);
    return this.procedureOptions.filter((opt: any) => !chosenValues.includes(opt.value));
  }


  availableIllnessOptions(currentIndex: number) {
    const chosenValues = this.procedureslist.controls
      .map((ctrl, i) => i === currentIndex ? null : ctrl.value.illness)
      .filter(v => !!v);
    return this.illnessOptionsPerRow.filter((opt: any) => !chosenValues.includes(opt.value));
  }

  buildForm(): void {
    const formControls: { [key: string]: FormControl | FormArray } = {};
    this.questionnaire.forEach((item, index) => {
      const fieldName = `question_${index}`;

      if (item.type === 'CHECKBOX') {
        // For checkboxes, create FormArray

        const checkboxArray = this.fb.array(
          item.possibleAnswers!.map((answer: any) => {
            const isChecked =
              Array.isArray(item.userInputs) &&
              item.userInputs.includes(answer.value); // ✅ check match

            return this.fb.control(isChecked); // true/false based on match
          }),
          [this.atLeastOneCheckboxValidator]
        );

        formControls[fieldName] = checkboxArray;
      } else if (item.type === 'DROPDOWN') {
        let valueToSet = item.userInputs && item.userInputs.length > 0 ? item.userInputs[0] : '';
        // For dropdown, create FormControl with validator

        formControls[fieldName] = this.fb.control(valueToSet, [Validators.required]);
      } else if (item.type === 'FREETEXT') {
        let valueToSet = item.userInputs && item.userInputs.length > 0 ? item.userInputs[0] : '';
        // For free text, create FormControl with validator
        formControls[fieldName] = this.fb.control(valueToSet, [Validators.required, Validators.minLength(2)]);
      }
    });

    this.dynamicForm = this.fb.group(formControls);
    // Subscribe to form value changes to update progress
    Object.keys(this.dynamicForm.controls).forEach(key => {
      this.dynamicForm.get(key)?.valueChanges.subscribe(() => {
        this.updateProgress();
      });
    });

    const hasAnyUserInput = this.questionnaire.some(
      q => Array.isArray(q.userInputs) && q.userInputs.length > 0
    );
    if (hasAnyUserInput) {
      this.updateProgress();
    }
  }

  // Custom validator for checkbox groups - at least one must be selected
  atLeastOneCheckboxValidator(control: AbstractControl) {
    const formArray = control as FormArray;
    const hasSelection = formArray.controls.some(control => control.value === true);
    return hasSelection ? null : { atLeastOneRequired: true };
  }

  getCheckboxFormArray(questionIndex: number): FormArray {
    return this.dynamicForm.get(`question_${questionIndex}`) as FormArray;
  }

  updateProgress(): void {
    this.completedSteps.clear();
    this.questionnaire.forEach((item, index) => {
      const fieldName = `question_${index}`;
      const control = this.dynamicForm.get(fieldName);
      if (control && control.valid) {
        if (item.type === 'CHECKBOX') {
          const formArray = control as FormArray;
          const hasSelection = formArray.controls.some(c => c.value === true);
          if (hasSelection) {
            this.completedSteps.add(index);
          }
        } else if (control.value && control.value.trim() !== '') {
          this.completedSteps.add(index);
        }
      }
    });
  }

  getProgressPercentage(): number {
    return Math.round((this.completedSteps.size / this.questionnaire.length) * 100);
  }

  goToStep(stepIndex: number): void {
    this.currentStep = stepIndex;
    this.ishide = false;
    setTimeout(() => {
      this.ishide = true;
    }, 5);
  }

  nextStep(): void {
    if (this.currentStep < this.questionnaire.length - 1) {
      this.currentStep++;
      this.ishide = false;
      setTimeout(() => {
        this.ishide = true;
      }, 5);
    }
  }

  previousStep(): void {
    if (this.currentStep > 0) {
      this.currentStep--;
      this.ishide = false;
      setTimeout(() => {
        this.ishide = true;
      }, 5);
    }
  }

  isStepCompleted(stepIndex: number): boolean {
    return this.completedSteps.has(stepIndex);
  }

  isStepCurrent(stepIndex: number): boolean {
    return this.currentStep === stepIndex;
  }

  onSubmitq(): void {
    this.onSubmit()
  }

  processFormData(): any[] {
    const result: any[] = [];
    this.questionnaire.forEach((item: any, index) => {
      const fieldName = `question_${index}`;
      const control = this.dynamicForm.get(fieldName);

      // Create a copy of the questionnaire item
      const questionnaireItem = {
        name: item.name,
        type: item.type,
        possibleAnswers: item.answers || item.possibleAnswers || null,
        userInputs: null as any
      };

      if (item.type === 'CHECKBOX') {
        const formArray = control as FormArray;
        const selectedOptions: string[] = [];

        formArray.controls.forEach((c, i) => {
          if (c.value === true) {
            selectedOptions.push(item.possibleAnswers![i]['value']);
          }
        });
        // For checkbox, userInputs should be an array if multiple selections, 
        // or a string if single selection
        if (selectedOptions.length >= 1) {
          questionnaireItem.userInputs = selectedOptions;
        } else {
          questionnaireItem.userInputs = null; // or "No" if you prefer default
        }
      } else if (item.type === 'DROPDOWN') {
        questionnaireItem.userInputs = [control?.value || null];
      }
      else if (item.type === 'FREETEXT') {
        questionnaireItem.userInputs = [control?.value];
      }
      result.push(questionnaireItem);
    });
    return result;
  }

  markAllFieldsAsTouchedq(): void {
    Object.keys(this.dynamicForm.controls).forEach((key: any) => {
      const control = this.dynamicForm.get(key);
      control?.markAsTouched();
      if (control instanceof FormArray) {
        control.controls.forEach(c => c.markAsTouched());
      }
    });
  }

  isFieldInvalid(questionIndex: number): boolean {
    const fieldName = `question_${questionIndex}`;
    const control = this.dynamicForm.get(fieldName);
    return !!(control && control.invalid && control.touched);
  }

  getFieldErrorq(questionIndex: number): string {
    const fieldName = `question_${questionIndex}`;
    const control = this.dynamicForm.get(fieldName);
    const item = this.questionnaire[questionIndex];

    if (control && control.errors && control.touched) {
      if (control.errors['required']) {
        return `${item.name} is required`;
      }
      if (control.errors['atLeastOneRequired']) {
        return 'Please select at least one option';
      }
      if (control.errors['minlength']) {
        return `Please enter at least ${control.errors['minlength'].requiredLength} characters`;
      }
    }
    return '';
  }

  // Handle checkbox change for dynamic form
  onCheckboxChangeq(step: number, index: number, event: Event): void {

    const target = event.target as HTMLInputElement;
    const formArray = this.getCheckboxFormArray(step);
    if (formArray && formArray.controls[index]) {
      formArray.controls[index].setValue(target?.checked || false);
    }
  }

  // Check if checkbox is selected
  isCheckboxSelected(step: number, index: number): boolean {
    const formArray = this.getCheckboxFormArray(step);
    if (formArray && formArray.controls[index]) {
      return formArray.controls[index].value === true;
    }
    return false;
  }

  toggleAccordion() {
    this.isAccordionOpen = !this.isAccordionOpen;
  }


  applyValidators(): void {
    // if (this.procedureOptions?.length > 0) {
    //   this.claimForm.get('procedure')?.setValidators([Validators.required]);
    //   this.claimForm.get('illness')?.setValidators([Validators.required]);
    // } else {
    //   this.claimForm.get('procedure')?.clearValidators();
    //   this.claimForm.get('illness')?.clearValidators();
    // }

    if (this.roomTypeOptions?.length > 0) {
      this.claimForm.get('roomType')?.setValidators([Validators.required]);
    } else {
      this.claimForm.get('roomType')?.clearValidators();
    }

    if (this.treatmentTypeOptions?.length > 0) {
      this.claimForm.get('treatmentType')?.setValidators([Validators.required]);
    } else {
      this.claimForm.get('treatmentType')?.clearValidators();
    }

    if (this.reasonForHospitalizationOptions?.length > 0) {
      this.claimForm.get('reasonForHospitalization')?.setValidators([Validators.required]);
    } else {
      this.claimForm.get('reasonForHospitalization')?.clearValidators();
    }

    if (this.billingTypeOptions?.length > 0) {
      this.claimForm.get('billingType')?.setValidators([Validators.required]);
    } else {
      this.claimForm.get('billingType')?.clearValidators();
    }

    // if (this.requestTypeOptions?.length > 0) {
    //   this.claimForm.get('requestType')?.setValidators([Validators.required]);
    // } else {
    //   this.claimForm.get('requestType')?.clearValidators();
    // }
    // Important: update value & validity
    Object.keys(this.claimForm.controls).forEach(control => {
      this.claimForm.get(control)?.updateValueAndValidity();
    });
  }

  private scrollToFirstInvalidControl() {
    const invalidControls = document.querySelectorAll('.is-invalid');
    if (invalidControls.length > 0) {
      (invalidControls[0] as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
      (invalidControls[0] as HTMLElement).focus();
    }
  }


  private getControl(path: string | [number, string]): AbstractControl | null {
    if (Array.isArray(path)) {
      const [index, field] = path;
      return (this.claimForm.get('procedures') as FormArray)?.at(index)?.get(field) || null;
    }
    return this.claimForm.get(path) || null;
  }

  hasFieldError(path: string | [number, string]): boolean {
    const ctrl = this.getControl(path);
    return !!(ctrl?.errors && ctrl.touched);
  }

  isFieldValid(path: string | [number, string]): boolean {
    const ctrl = this.getControl(path);
    return !!(ctrl?.valid && ctrl.touched);
  }

  getFieldError(path: string | [number, string]): string {
    const ctrl = this.getControl(path);
    if (ctrl?.errors && ctrl.touched) {
      if (ctrl.errors['required']) {
        const fieldName = Array.isArray(path) ? path[1] : path;
        return `${this.getFieldDisplayName(fieldName)} is required`;
      }
    }
    return '';
  }

  onDropdownChangeq(currentStep: any, $event: any) {
    this.dynamicForm.patchValue({ [`question_${currentStep}`]: $event.target.value }, { emitEvent: true })
    this.updateProgress();
  }

  selectionChanged(event: any) {
    this.claimForm.patchValue({ preExistingDiseases: event }, { emitEvent: true })
  }


  dateRangeValidator(group: AbstractControl): ValidationErrors | null {
    const admissionDate = group.get('dateOfAdmission')?.value;
    const dischargeDate = group.get('dateOfDischarge')?.value;

    if (!admissionDate || !dischargeDate) {
      return null;
    }

    const admission = new Date(admissionDate);
    const discharge = new Date(dischargeDate);

    // Normalize to date only (ignore time)
    admission.setHours(0, 0, 0, 0);
    discharge.setHours(0, 0, 0, 0);

    // Validation rule
    return discharge < admission ? { dateRangeInvalid: true } : null;
  }

  get dateRangeInvalid(): boolean {
    return !!this.claimForm.errors?.['dateRangeInvalid'];
  }


  formatDateOnly(dateString: string): string {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  }

  changesReasonForHospitalization() {
    this.claimForm.get('reasonForHospitalization')?.valueChanges.subscribe(value => {
      this.setMaternityValidators();    
      this.completedSteps.clear();
      this.currentStep = 0;
      this.buildForm();
    });
  }


  get preExistingDiseases(): FormArray {
    return this.claimForm.get('preExistingDiseases') as FormArray;
  }

  addPEDRow() {
    // if no more available diseases, still allow adding but disease dropdown will be empty
    this.preExistingDiseases.push(this.fb.group({
      disease: [''],
      date: [''],      // full date yyyy-mm-dd
      year: ['', [Validators.min(0), Validators.max(50)]],      // numeric year
      month: [''],
      name: [''],
      icdCode: [''],    // numeric month 1-12
    }));
  }

  removePEDRow(index: number) {
    this.preExistingDiseases.removeAt(index);
  }

  /** Return available disease options for row i:
   *  - Keep the current row's selected value (so it doesn't disappear while editing)
   *  - Exclude values selected in other rows
   */
  availableDiseases(i: number) {
    const selectedValues = this.preExistingDiseases.controls
      .map((ctrl, idx) => idx === i ? null : ctrl.get('disease')?.value)
      .filter(v => v); // non-empty

    return this.multipleOptions.filter((d: any) =>
      d.value === this.getDiseaseValue(i) || !selectedValues.includes(d.value)
    );
  }

  private getDiseaseValue(i: number): string | null {
    const ctrl = this.preExistingDiseases.at(i);
    return ctrl ? (ctrl.get('disease')?.value || null) : null;
  }

  syncValues(i: number, changed: 'date' | 'year' | 'month') {
    const group = this.preExistingDiseases.at(i) as FormGroup;
    if (!group) return;

    const today = new Date();
    const dateVal = group.get('date')?.value;
    const yearCount = Number(group.get('year')?.value);
    const monthCount = Number(group.get('month')?.value);

    // -------------------------------------------------------
    // 0️⃣ If DATE cleared → reset year & month = 0
    // -------------------------------------------------------
    if (changed === 'date' && !dateVal) {
      group.patchValue(
        {
          year: 0,
          month: 0
        },
        { emitEvent: false }
      );
      return;
    }

    // -------------------------------------------------------
    // 1️⃣ DATE SELECTED → year = years difference, month = months difference
    // -------------------------------------------------------
    if (changed === 'date' && dateVal) {
      const d = new Date(dateVal);

      const diffMonths =
        (today.getFullYear() - d.getFullYear()) * 12 +
        (today.getMonth() - d.getMonth());

      const diffYears = Math.floor(diffMonths / 12);

      group.patchValue(
        {
          year: diffYears,   // number of years ago
          month: diffMonths  // number of months ago
        },
        { emitEvent: false }
      );
      return;
    }

    // -------------------------------------------------------
    // 2️⃣ MONTH ENTERED → convert months ago → set date + years count
    // -------------------------------------------------------
    if (changed === 'month' && monthCount >= 0) {
      if (monthCount === 0) {
        group.patchValue(
          {
            date: "",
            year: 0
          },
          { emitEvent: false }
        );
        return;
      }

      // calculate actual date (today - monthCount)
      const d = new Date(today.getFullYear(), today.getMonth() - monthCount, 1);

      const yearsAgo = Math.floor(monthCount / 12);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = "01"; // always first of month

      group.patchValue(
        {
          date: `${yyyy}-${mm}-${dd}`,
          year: yearsAgo
        },
        { emitEvent: false }
      );
      return;
    }

    // -------------------------------------------------------
    // 3️⃣ YEAR ENTERED → convert years ago → set date + months count
    // -------------------------------------------------------
    if (changed === 'year' && yearCount >= 0) {
      if (yearCount === 0) {
        group.patchValue(
          {
            date: "",
            month: 0
          },
          { emitEvent: false }
        );
        return;
      }

      const actualYear = today.getFullYear() - yearCount;
      const d = new Date(actualYear, 0, 1); // Jan 1 of that year
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = "01"; // always first of month
      group.patchValue(
        {
          date: `${yyyy}-${mm}-${dd}`,
          month: yearCount * 12
        },
        { emitEvent: false }
      );
      return;
    }
  }
  // Optional helper to check if a disease value is already selected (useful for disabling add)
  isDiseaseSelected(value: string) {
    return this.preExistingDiseases.controls.some(ctrl => ctrl.get('disease')?.value === value);
  }

  onDiseaseselected(event: any, i: number) {
    const selectedValue = event;
    const group = this.preExistingDiseases.at(i) as FormGroup;

    // If a disease is selected, update the form group
    if (selectedValue) {
      group.patchValue({
        icdCode: selectedValue,
        name: this.getIcdCodeForDisease(selectedValue)
      });
    }
  }

  getIcdCodeForDisease(diseaseValue: string): string {
    const disease = this.multipleOptions.find((d: any) => d.value === diseaseValue);
    return disease ? disease.label : '';
  }

  blockExtraDigits(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;

    // Allow control keys
    const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'];
    if (allowedKeys.includes(event.key)) return;

    // Block further digits when length is already 4
    if (input.value.length >= 2) {
      event.preventDefault();
    }
  }

  get lastPEDRowValid(): boolean {
    const arr = this.preExistingDiseases;
    if (!arr || arr.length === 0) return true;

    const lastRow = arr.at(arr.length - 1);
    return lastRow.valid;
  }

  setMaternityValidators() {
    const reason = this.claimForm.get('reasonForHospitalization')?.value;
    const maternityControls = ['maternityA', 'maternityP', 'maternityG', 'maternityL'];

    if (reason === 'MTN') {
      // Make required
      maternityControls.forEach(ctrl => {
        const control = this.claimForm.get(ctrl);
        control?.setValidators([Validators.required]);
        control?.updateValueAndValidity({ onlySelf: true });
      });
    } else {
      // Remove required + clear errors
      maternityControls.forEach(ctrl => {
        const control = this.claimForm.get(ctrl);
        control?.clearValidators();
        control?.setErrors(null);          // IMPORTANT FIX
        control?.markAsUntouched();      // remove red error UI
        control?.updateValueAndValidity({ onlySelf: true });
      });
    }
  }


  patchValuesData() {
    const exitValue = this.dataService.claimData()?.claimInitialData; 
    if(!exitValue){
      return;
    }
    this.claimForm.patchValue({
      roomType: exitValue.roomType,
      treatmentType: exitValue.treatmentType,
      reasonForHospitalization: exitValue.reasonForHospitalization,
      maternityA: exitValue.maternityA,
      maternityP: exitValue.maternityP,
      maternityG: exitValue.maternityG,
      maternityL: exitValue.maternityL,
      billingType: exitValue.billingType,
      dateOfAdmission: exitValue.dateOfAdmission,
      dateOfDischarge: exitValue.dateOfDischarge,
      typeOfHospitalization: exitValue.typeOfHospitalization,
      billPresentInPreAuth: exitValue.billPresentInPreAuth,
    });

    // Patch Procedures
    const procedureArray = this.claimForm.get('procedures') as FormArray;
    procedureArray.clear();
    if (exitValue.procedures && exitValue.procedures.length > 0) {
      exitValue.procedures.forEach((proc: any) => {
        const group = this.createProcedureGroup();
        group.patchValue({
          procedure: proc.procedure,
          illness: proc.illness
        });
        procedureArray.push(group);
      });
    }

    // Patch Pre-Existing Diseases
    const pedArray = this.claimForm.get('preExistingDiseases') as FormArray;
    pedArray.clear();
    if (exitValue.preExistingDiseases && exitValue.preExistingDiseases.length > 0) {
      exitValue.preExistingDiseases.forEach((ped: any) => {
        const group = this.fb.group({
          disease: [ped.disease],
          date: [ped.date],
          year: [ped.year, [Validators.min(0), Validators.max(50)]],
          month: [ped.month],
          name: [ped.name],
          icdCode: [ped.icdCode],
        });
        pedArray.push(group);
      });
    }

    // Patch Line Items (Bills)
    const billsArray = this.claimForm.get('line_items') as FormArray;
    billsArray.clear();
    if (exitValue.line_items && exitValue.line_items.length > 0) {
      exitValue.line_items.forEach((item: any) => {
        const group = this.createBillGroup();
        group.patchValue(item);
        billsArray.push(group);
      });
    }
    // Patch Questionnaire
    if (exitValue.questionnaire && exitValue.questionnaire.length > 0) {
      this.questionnaire = exitValue.questionnaire as any;      
      this.buildForm();
    }
    this.claimForm.updateValueAndValidity();
  }


}

