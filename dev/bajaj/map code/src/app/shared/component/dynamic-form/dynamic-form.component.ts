import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators, FormArray } from '@angular/forms';
import { SharedService } from '../../../core/services/shared.service';
import { ShareClaimdataService } from '../../../core/services/claim/share-claimdata.service';

@Component({
  selector: 'app-dynamic-form',
  templateUrl: './dynamic-form.component.html',
  styleUrl: './dynamic-form.component.css'
})
export class DynamicFormComponent implements OnInit {
  @Output() submitAdjudicationData = new EventEmitter<any>();
  @Input() formJson: any;
  @Input() hideSubmitButton:boolean = false;
  @Input() sectionId:any;
  data: any;
  defaultData: any;
  sectionGroups: any[] = [];
  dynamicForm!: FormGroup;
  parentChildMap: { [key: string]: any[] } = {};
  dataKeys: string[] = []; // Preserve original key order

  constructor(private fb: FormBuilder, 
    private sharedService: SharedService,
    public shareClaimdataService: ShareClaimdataService) { }

  ngOnInit() {

    if (this.formJson) {
      this.data = this.formJson;
      this.processData();
      this.buildForm();
      this.patchFormValues();
    }
    this.defaultData = this.shareClaimdataService.reviewData;
  }

  /**
    * Process the object structure
    * Handle both simple arrays and nested arrays
    */
  processData() {
    const fieldsArray: any[] = [];
    this.dataKeys = Object.keys(this.data);
   
    this.dataKeys.forEach(key => {
      const value = this.data[key];

      if (Array.isArray(value)) {
        if (value.length > 0) {
          // Check if it's a nested array (like radiologistDetails)
          if (Array.isArray(value[0])) {
            // Handle nested array - use first sub-array as template
            const templateFields = value[0];
            if (templateFields.length > 0 && templateFields[0].parentField) {
              this.parentChildMap[key] = templateFields;

              // Add all nested fields to fieldsArray for section grouping
              value.forEach(subArray => {
                subArray.forEach((field: any) => fieldsArray.push(field));
              });
            }
          } else if (value[0] && value[0].parentField) {
            // Handle simple parent-child array (like pathologistDetails)
            this.parentChildMap[key] = value;
            value.forEach(child => fieldsArray.push(child));
          }
        }
      } else if (value && typeof value === 'object' && value.fieldName) {
        // Regular field object
        fieldsArray.push(value);
      }
    });

    // Group by section
    const grouped = this.groupBySection(fieldsArray);
    this.sectionGroups = Object.keys(grouped).map(key => ({
      section: key,
      fields: grouped[key]
    }));
  }

  groupBySection(data: any[]) {
    return data.reduce((acc, item) => {
      if (!acc[item.sectionName]) acc[item.sectionName] = [];
      acc[item.sectionName].push(item);
      return acc;
    }, {} as any);
  }

  /**
   * Build the reactive form
   */
  buildForm() {
    const group: any = {};
    this.dataKeys.forEach(key => {
      const value = this.data[key];
      if (Array.isArray(value)) {
        // Create FormArray for parent fields (both simple and nested)
        if (value.length > 0) {
          const isNestedArray = Array.isArray(value[0]);
          const hasParentField = isNestedArray ?
            (value[0].length > 0 && value[0][0].parentField) :
            (value[0] && value[0].parentField);

          if (hasParentField) {
            group[key] = this.fb.array([]);
          }
        }
      } else if (value && typeof value === 'object' && value.fieldName) {
        // Create FormControl for regular fields
        const field = value;
        const defaultValue = this.getDefaultValue(field);

        const validators = [];
        if (field.mandatory) validators.push(Validators.required);
        if (field.validPattern && field.validPattern.trim()) {
          validators.push(Validators.pattern(field.validPattern));
        }

        group[field.fieldName] = new FormControl(defaultValue, validators);
      }
    });

    this.dynamicForm = this.fb.group(group, {
    validators: this.sharedService.dateRangeValidator.bind(this.sharedService),
  });
  }

  /**
   * Get default value for a field
   */
  getDefaultValue(field: any) {
    if (field.answers) {
      if (Array.isArray(field.answers) && field.answers.length > 0) {
        return field.answers[0];
      } else if (typeof field.answers === 'string') {
        return field.answers;
      }
    }
    if (field.defaultValue) {
      return Array.isArray(field.defaultValue) && field.defaultValue.length
        ? field.defaultValue[0]
        : field.defaultValue;
    }
    return null;
  }

  /**
   * Get FormArray for a parent field
   */
  getFormArray(parentField: string): FormArray {
    return this.dynamicForm.get(parentField) as FormArray;
  }

  /**
   * Add a new child group to the FormArray
   */
  addChild(parentField: string) {
    const childFields = this.parentChildMap[parentField];
    if (!childFields) return;

    const controls: any = {};

    childFields.forEach(field => {
      const validators = [];
      if (field.mandatory) validators.push(Validators.required);
      if (field.validPattern && field.validPattern.trim()) {
        validators.push(Validators.pattern(field.validPattern));
      }
      controls[field.fieldName] = new FormControl('', validators); // Empty answer
    });

    this.getFormArray(parentField).push(this.fb.group(controls));
  }

  /**
   * Remove a child group from the FormArray
   */
  removeChild(parentField: string, index: number) {
    this.getFormArray(parentField).removeAt(index);
  }

  /**
   * Get unique parent fields from a section's fields
   */
  getUniqueParentFields(fields: any[]): string[] {
    const parents = fields
      .filter(f => f.parentField)
      .map(f => f.parentField);
    return Array.from(new Set(parents));
  }

  /**
   * Submit the form - returns data in same structure as input
   */
  onSubmit() {
    if (this.dynamicForm.invalid) {
      this.dynamicForm.markAllAsTouched();
    
      this.scrollToFirstError();
      return;
    }

    const formValue = this.dynamicForm.value;
    const result: any = {};

    // Iterate through original keys to preserve order
    this.dataKeys.forEach(key => {
      const value = this.data[key];

      if (Array.isArray(value)) {
        if (value.length > 0) {
          const isNestedArray = Array.isArray(value[0]);

          if (isNestedArray) {
            // Handle nested array (radiologistDetails)
            const parentFormArray = formValue[key] || [];
            const nestedResult: any[][] = [];

            parentFormArray.forEach((formGroupValue: any) => {
              const subArray: any[] = [];
              value[0].forEach((fieldDef: any) => {
                const fieldValue = formGroupValue[fieldDef.fieldName];
                subArray.push({
                  type: fieldDef.type,
                  fieldName: fieldDef.fieldName,
                  label: fieldDef.label,
                  mandatory: fieldDef.mandatory,
                  answers: fieldValue !== null && fieldValue !== undefined && fieldValue !== ''
                    ? [fieldValue]
                    : (fieldDef.answers || ['']),
                  possibleAnswers: fieldDef.possibleAnswers,
                  defaultValue: fieldDef.defaultValue,
                  validPattern: fieldDef.validPattern,
                  infoText: fieldDef.infoText,
                  sectionName: fieldDef.sectionName,
                  parentField: fieldDef.parentField
                });
              });
              nestedResult.push(subArray);
            });

            result[key] = nestedResult;
          } else if (value[0] && value[0].parentField) {
            // Handle simple parent-child array (pathologistDetails)
            const parentFormArray = formValue[key] || [];
            const simpleResult: any[][] = [];

            parentFormArray.forEach((formGroupValue: any, idx: number) => {
              const subArray: any[] = [];
              this.parentChildMap[key].forEach((fieldDef: any) => {
                const fieldValue = formGroupValue[fieldDef.fieldName];
                subArray.push({
                  type: fieldDef.type,
                  fieldName: fieldDef.fieldName,
                  label: fieldDef.label,
                  mandatory: fieldDef.mandatory,
                  answers: fieldValue !== null && fieldValue !== undefined && fieldValue !== ''
                    ? fieldValue // For pathologistDetails, answers is string
                    : (fieldDef.answers || ''),
                  possibleAnswers: fieldDef.possibleAnswers,
                  defaultValue: fieldDef.defaultValue,
                  validPattern: fieldDef.validPattern,
                  infoText: fieldDef.infoText,
                  sectionName: fieldDef.sectionName,
                  parentField: fieldDef.parentField,
                  _index: idx + 1
                });
              });
              simpleResult.push(subArray);
            });

            result[key] = simpleResult;
          }
        } else {
          // Empty array
          result[key] = [];
        }
      } else if (value && typeof value === 'object' && value.fieldName) {
        // Regular field - return field object with answers array
        const field = value;
        const fieldValue = formValue[field.fieldName];

        result[key] = {
          ...field,
          answers: fieldValue !== null && fieldValue !== undefined && fieldValue !== ''
            ? [fieldValue]
            : field.answers
        };
      }
    });

    if (result.radiologistDetails.length == 0) {
      result.radiologistDetails = this.defaultData.radiologistDetails
    }
    if (result.pathologistDetails.length == 0) {
      result.pathologistDetails = this.defaultData.pathologistDetails
    }
    this.submitAdjudicationData.emit(result);
  }

  /**
   * Check if FormArray has items
   */
  hasFormArrayItems(parentField: string): boolean {
    return this.getFormArray(parentField)?.length > 0;
  }

  /**
   * Patch form values from existing data (including FormArrays)
   */
  patchFormValues() {
    const patchData: any = {};

    this.dataKeys.forEach(key => {
      const value = this.data[key];

      if (Array.isArray(value)) {
        if (value.length > 0) {
          const isNestedArray = Array.isArray(value[0]);

          if (isNestedArray) {
            // Handle nested array (radiologistDetails)
            const parentFieldName = key;
            const formArray = this.getFormArray(parentFieldName);

            value.forEach((subArray: any[]) => {
              const controls: any = {};
              subArray.forEach((fieldDef: any) => {
                const validators = [];
                if (fieldDef.mandatory) validators.push(Validators.required);
                if (fieldDef.validPattern && fieldDef.validPattern.trim()) {
                  validators.push(Validators.pattern(fieldDef.validPattern));
                }

                // Extract value from answers
                const answerValue = fieldDef.answers && Array.isArray(fieldDef.answers) && fieldDef.answers.length > 0
                  ? fieldDef.answers[0]
                  : (fieldDef.answers || '');

                controls[fieldDef.fieldName] = new FormControl(answerValue, validators);
              });

              formArray.push(this.fb.group(controls));
            });
          } else if (value[0] && value[0].parentField) {
            // Handle simple parent-child array (pathologistDetails)
            const parentFieldName = key;
            const formArray = this.getFormArray(parentFieldName);

            // Group fields by _index
            const groupedByIndex: { [index: number]: any } = {};

            value.forEach((fieldDef: any) => {
              const index = fieldDef._index || 1;
              if (!groupedByIndex[index]) {
                groupedByIndex[index] = {};
              }

              // Extract value from answers (string for pathologistDetails)
              const answerValue = typeof fieldDef.answers === 'string'
                ? fieldDef.answers
                : (fieldDef.answers && Array.isArray(fieldDef.answers) && fieldDef.answers.length > 0
                  ? fieldDef.answers[0] : '');

              groupedByIndex[index][fieldDef.fieldName] = answerValue;
            });

            // Create FormGroups for each index
            const uniqueIndexes = Object.keys(groupedByIndex).map(Number).sort((a, b) => a - b);

            uniqueIndexes.forEach(index => {
              const groupData = groupedByIndex[index];

              const controls: any = {};
              this.parentChildMap[parentFieldName].forEach((field: any) => {
                const validators = [];
                if (field.mandatory) validators.push(Validators.required);
                if (field.validPattern && field.validPattern.trim()) {
                  validators.push(Validators.pattern(field.validPattern));
                }

                controls[field.fieldName] = new FormControl(groupData[field.fieldName] || '', validators);
              });

              formArray.push(this.fb.group(controls));
            });
          }
        }
      } else if (value && typeof value === 'object' && value.fieldName) {
        // Regular field - extract value from answers array
        const field = value;
        if (field.answers) {
          if (Array.isArray(field.answers) && field.answers.length > 0) {
            patchData[field.fieldName] = field.answers[0];
          } else if (typeof field.answers === 'string') {
            patchData[field.fieldName] = field.answers;
          }
        }
      }
    });

    // Patch regular fields
    if (Object.keys(patchData).length > 0) {
      this.dynamicForm.patchValue(patchData);
    }
  }



/**
 * Find and scroll to the first error field
 */
scrollToFirstError() {
  // Get all form control errors
  const firstErrorField = this.findFirstErrorField();
  
  if (firstErrorField) {
    // Find which section contains this field
    const sectionIndex = this.findSectionIndexForField(firstErrorField);
    
    if (sectionIndex !== -1) {
      // Open the accordion section
      this.openAccordionSection(sectionIndex);
      
      // Scroll to the error field after accordion animation
      setTimeout(() => {
        this.scrollToErrorField(firstErrorField);
      }, 300); // Wait for accordion animation
    }
  }
}

/**
 * Find the first field with an error
 */
findFirstErrorField(): string | null {
  const formControls = this.dynamicForm.controls;
  
  // Check regular form controls first
  for (const controlName in formControls) {
    const control = formControls[controlName];
    
    if (control instanceof FormControl && control.invalid && control.touched) {
      return controlName;
    }
    
    // Check FormArray controls
    if (control instanceof FormArray) {
      for (let i = 0; i < control.length; i++) {
        const formGroup = control.at(i) as FormGroup;
        if (formGroup && formGroup.invalid) {
          for (const fieldName in formGroup.controls) {
            const fieldControl = formGroup.get(fieldName);
            if (fieldControl && fieldControl.invalid && fieldControl.touched) {
              return `${controlName}_${i}_${fieldName}`;
            }
          }
        }
      }
    }
  }
  
  return null;
}

/**
 * Find which section contains the error field
 */
findSectionIndexForField(fieldIdentifier: string): number {
  // Handle FormArray field identifiers
  if (fieldIdentifier.includes('_')) {
    const parts = fieldIdentifier.split('_');
    const parentField = parts[0];
    
    // Find section containing this parent field
    for (let i = 0; i < this.sectionGroups.length; i++) {
      const section = this.sectionGroups[i];
      const parentFields = this.getUniqueParentFields(section.fields);
      if (parentFields.includes(parentField)) {
        return i;
      }
    }
  } else {
    // Handle regular field
    for (let i = 0; i < this.sectionGroups.length; i++) {
      const section = this.sectionGroups[i];
      const fieldExists = section.fields.some((field: any) => 
        field.fieldName === fieldIdentifier && !field.parentField
      );
      if (fieldExists) {
        return i;
      }
    }
  }
  
  return -1;
}

/**
 * Open accordion section
 */
openAccordionSection(sectionIndex: number) {
  // Close all accordion sections first
  const allCollapseElements = document.querySelectorAll('.accordion-collapse');
  allCollapseElements.forEach((element, index) => {
    if (index !== sectionIndex) {
      element.classList.remove('show');
      element.classList.add('collapse');
    }
  });
  
  // Open the target section
  const targetCollapse = document.querySelector(`#collapse${sectionIndex}`);
  if (targetCollapse) {
    targetCollapse.classList.add('show');
    targetCollapse.classList.remove('collapse');
    
    // Update button state
    const button = document.querySelector(`button[data-bs-target="#collapse${sectionIndex}"]`);
    if (button) {
      button.setAttribute('aria-expanded', 'true');
      button.classList.remove('collapsed');
    }
  }
}

/**
 * Scroll to the error field
 */
scrollToErrorField(fieldIdentifier: string) {
  let targetElement: HTMLElement | null = null;
  
  // Handle FormArray field identifiers
  if (fieldIdentifier.includes('_')) {
    const parts = fieldIdentifier.split('_');
    const parentField = parts[0];
    const arrayIndex = parseInt(parts[1]);
    const fieldName = parts[2];
    
    // Find the specific FormArray field
    const selector = `[formArrayName="${parentField}"] [formGroupName="${arrayIndex}"] [formControlName="${fieldName}"]`;
    targetElement = document.querySelector(selector);
  } else {
    // Handle regular field
    const selector = `[formControlName="${fieldIdentifier}"]`;
    targetElement = document.querySelector(selector);
  }
  
  if (targetElement) {
    // Scroll to the element
    targetElement.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
      inline: 'nearest'
    });
    
    // Focus the element
    targetElement.focus();
    
    // Add temporary highlight
    this.highlightErrorField(targetElement);
  }
}

/**
 * Highlight error field temporarily
 */
highlightErrorField(element: HTMLElement) {
  // Add error highlight class
  element.classList.add('error-highlight');
  
  // Remove highlight after 3 seconds
  setTimeout(() => {
    element.classList.remove('error-highlight');
  }, 3000);
}

 get dateRangeInvalid(): boolean {
    return !!this.dynamicForm.errors?.['dateRangeInvalid'];
  }

  get dateOfAdmissionBeforeAdmissionInvalid(): boolean {
    return !!this.dynamicForm.errors?.['deathBeforeAdmission'];
  }

   get dateOfBirthInFutureInvalid(): boolean {
    return !!this.dynamicForm.errors?.['dateOfBirthInFuture'];
  }

  get deathBeforeBirthInvalid(): boolean {
    return !!this.dynamicForm.errors?.['deathBeforeBirth'];
  }


}