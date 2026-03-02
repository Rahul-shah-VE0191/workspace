import { AfterViewInit, Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ReAssignmentService } from '../../../core/services/re-assignment/re-assignment.service';

interface DropdownOption {
  value: string;
  label: string;
  isDisble?: boolean
}
@Component({
  selector: 'app-re-assignment',
  templateUrl: './re-assignment.component.html',
  styleUrl: './re-assignment.component.css'
})
export class ReAssignmentComponent implements OnInit, AfterViewInit {
  @Input() assignmentData!: any;
  @Output() closedModal = new EventEmitter();
  reAssignmentForm!: FormGroup;
  isLoading = false;
  reasonsPanelOpen = false;
  reasonsOptions: DropdownOption[] = [];
  priorityOptions: any = []
  isReasonsDropdownShow: boolean = false
  // Dropdown options
  assignToOptions: DropdownOption[] = [
    { value: 'bill_re_assignment', label: 'Bill Re-Assignment', isDisble: false },
    { value: 'tariff_re_assignment', label: 'Tariff Re-Assignment' },
    { value: 'procedure_construct_deductions_re_assignment', label: 'Procedure Construct Deductions Re-Assignment', isDisble: false },
    { value: 'vneuron_re_assignment', label: 'Vneuron Re-Assignment', isDisble: false },
    { value: 'pml_rules_re_assignment', label: 'PML Rules Re-Assignment', isDisble: false }
  ];

  billToOptions: DropdownOption[] = [
    { value: 'mark_specific_items', label: 'Mark specific items on the dashboard that are incorrect' },
    { value: 'pharmacy_not_parsed', label: 'Pharmacy not parsed or partially parsed.' },
    { value: 'summary_bill_parsed', label: 'Summary bill parsed instead of detailed bill' },
    { value: 'wrong_bill_items', label: 'Complete or Substantial wrong bill items digitized' },
    { value: 'other', label: 'other' }
  ];

  tariffOptions: DropdownOption[] = [
    { value: 'incorrect_master_categories', label: 'Incorrect Master Categories' },
    { value: 'mark_specific_items', label: 'Mark specific items on the dashboard that are incorrect' },
    { value: 'incorrect_room_type', label: 'Incorrect Room Type' },    
    { value: 'other', label: 'other' }
  ];

  
constructDeductionsOptions: DropdownOption[] = [   
    { value: 'incorrect_procedure_construct_deductions', label: 'Incorrect Procedure Construct Deductions' },
    { value: 'other', label: 'other' }
  ];

  reAssType: any = {
    bill_re_assignment: 'bill',
    tariff_re_assignment: 'tariff',
    pml_rules_re_assignment: 'pml',
    procedure_construct_deductions_re_assignment: 'pcd',
    vneuron_re_assignment: 'vneuron'
  }

  pmlOptions: DropdownOption[] = [
    { value: 'mou', label: 'MOU' },
    { value: 'co_pay', label: 'Co-Pay' },
    { value: 'proportionate_disc', label: 'Proportionate Disc' },
    { value: 'room_limit', label: 'Room Limit' },
    { value: 'sublimit', label: 'Sublimit' },
    { value: 'riders', label: 'Riders' },
    { value: 'enhancement_of_sum_insured', label: 'Enhancement of Sum Insured' },
    { value: 'cb', label: 'CB' },
    { value: 'gst', label: 'GST' },
  ];

  vneuronOptions: DropdownOption[] = [
    { value: 'vneuron_rejected', label: 'Vneuron Rejected' },

  ];

  constructor(private fb: FormBuilder, private reAssignmentService: ReAssignmentService) { }

  ngOnInit(): void {
    this.reAssignmentService;   
    this.initializeForm();
  }

  ngAfterViewInit() {
    this.createDropdown()
  }


  private initializeForm(): void {
    this.reAssignmentForm = this.fb.group({
      assignTo: ['', [Validators.required]],
      reasons2: [[], []],
      reasons: [[], [Validators.required]],
      remarks: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  // Form validation methods
  hasFieldError(fieldName: string): boolean {
    const field = this.reAssignmentForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  isFieldValid(fieldName: string): boolean {
    const field = this.reAssignmentForm.get(fieldName);
    return !!(field && field.valid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.reAssignmentForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) {
        return `${this.getFieldLabel(fieldName)} is required`;
      }
      if (field.errors['minlength']) {
        return `${this.getFieldLabel(fieldName)} must be at least ${field.errors['minlength'].requiredLength} characters`;
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      'assignTo': 'Assign To',
      'reasons2': 'reasons2',
      'reasons': 'Reasons',
      'remarks': 'Remarks'
    };
    return labels[fieldName] || fieldName;
  }

  onSubmit(): void {
    if (this.reAssignmentForm.valid) {
      this.isLoading = true;      
      // Simulate API call
      setTimeout(() => {
        this.isLoading = false;
        const combineData = { ...this.reAssignmentForm.value, ...this.assignmentData }
        this.reAssignmentService.createClaimObject(
          this.assignmentData?.claim_Id,
          this.assignmentData?.claim,
          this.reAssType[this.reAssignmentForm.value.assignTo],
          combineData
        )
        this.onCancel();
        this.closedModal.emit();
      }, 2000);
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.reAssignmentForm.controls).forEach(key => {
        this.reAssignmentForm.get(key)?.markAsTouched();
      });
    }
  }

  onCancel(): void {
    // Reset form and close modal
    this.reAssignmentForm.reset();
    this.closedModal.emit();
    // Emit event or call service to close modal

  }

  createDropdown() {
    this.updateAssignToOptions(this.assignmentData?.reAssignType)
    this.reAssignmentForm.valueChanges.subscribe(r => {      
      if (r.assignTo == 'bill_re_assignment') {
        this.priorityOptions = this.billToOptions
      } else if (r.assignTo == 'tariff_re_assignment') {
        this.priorityOptions = this.tariffOptions
      }
       else if (r.assignTo == 'procedure_construct_deductions_re_assignment') {
        this.priorityOptions = this.constructDeductionsOptions;
      }
      else if (r.assignTo == 'vneuron_re_assignment') {
        this.priorityOptions = this.vneuronOptions;
        this.isReasonsDropdownShow = true;
      }
      else if (r.assignTo == 'pml_rules_re_assignment') {
        this.priorityOptions = this.pmlOptions
      }
     
      // sync reasons options with current priority options
      this.reasonsOptions = this.priorityOptions;
      // reset reasons if not compatible
      const currentReasons: string[] = this.reAssignmentForm.get('reasons')?.value || [];
      const validValues = new Set(this.reasonsOptions.map(o => o.value));
      if (currentReasons.some(v => !validValues.has(v))) {
        this.reAssignmentForm.patchValue({ reasons: [] }, { emitEvent: false });
      }

    })
  }

  updateAssignToOptions(type: string) {   
    // Define mapping for each case
    const mapping: Record<string, string[]> = {
      bill: ['bill_re_assignment', 'tariff_re_assignment', 'procedure_construct_deductions_re_assignment',],
      tariff: ['tariff_re_assignment'],
      pml: ['pml_rules_re_assignment'],
      vneur: [ 'vneuron_re_assignment']
    };     
    const enabledValues = mapping[type] || [];
    const setDefultValue = (enabledValues.length > 1) ? enabledValues[0] : enabledValues
    this.reAssignmentForm.patchValue({ assignTo: setDefultValue })

    if (setDefultValue == 'bill_re_assignment') {
      this.priorityOptions = this.billToOptions
    } else if (setDefultValue == 'tariff_re_assignment') {
      this.priorityOptions = this.tariffOptions;
      this.isReasonsDropdownShow = true;
    }
    else if (setDefultValue == 'pml_rules_re_assignment') {
      this.priorityOptions = this.pmlOptions;
      this.isReasonsDropdownShow = true;
    }

    else if (setDefultValue == 'procedure_construct_deductions_re_assignment') {
      this.priorityOptions = this.constructDeductionsOptions;
      this.isReasonsDropdownShow = true;
    }

    else if (setDefultValue == 'vneuron_re_assignment') {
      this.priorityOptions = this.vneuronOptions;
      this.isReasonsDropdownShow = true;
    }
    // initialize reasons options and reset selection
    this.reasonsOptions = this.priorityOptions;
    this.reAssignmentForm.patchValue({ reasons: [] }, { emitEvent: false });

    // Update isDisble property dynamically
    this.assignToOptions = this.assignToOptions.map(opt => ({
      ...opt,
      isDisble: !enabledValues.includes(opt.value)  // true if not in enabledValues
    }));
  }

  toggleReasonsPanel(): void {
    this.reasonsPanelOpen = !this.reasonsPanelOpen;
  }

  isReasonSelected(fieldtype: string, value: string): boolean {
    const selected: string[] = this.reAssignmentForm.get(fieldtype)?.value || [];
    return selected.includes(value);
  }

  onReasonToggle(fieldtype: string, value: string, checked: boolean): void {
    const control = this.reAssignmentForm.get(fieldtype);
    if (!control) { return; }
    const current: string[] = control.value || [];
    const next = checked ? Array.from(new Set([...current, value])) : current.filter(v => v !== value);
    control.setValue(next);
    control.markAsTouched();
  }

  getSelectedReasonsLabel(fieldtype: string,): string {
    const selected: string[] = this.reAssignmentForm.get(fieldtype)?.value || [];
    if (!selected.length) { return 'Select Reasons'; }
    const labels = this.reasonsOptions
      .filter(o => selected.includes(o.value))
      .map(o => o.label);
    return labels.join(', ');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    const reasonsPanel = document.querySelector('.reasons-panel');
    const reasonsTrigger = document.querySelector('.form-control.cursorPointer');

    // Close dropdown if clicking outside the reasons panel and trigger
    if (this.reasonsPanelOpen &&
      !reasonsPanel?.contains(target) &&
      !reasonsTrigger?.contains(target)) {
      this.reasonsPanelOpen = false;
    }
  }

}
