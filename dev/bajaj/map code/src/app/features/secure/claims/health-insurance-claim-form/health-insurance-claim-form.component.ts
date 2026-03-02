import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SharedService } from '../../../../core/services/shared.service';
import { DataService } from '../../../../core/services/claimDetails-Service';

@Component({
  selector: 'app-health-insurance-claim-form',
  templateUrl: './health-insurance-claim-form.component.html',
  styleUrl: './health-insurance-claim-form.component.css'
})
export class HealthInsuranceClaimFormComponent implements OnInit {
  @Input() claimDataFrom: any; // Input property to receive claim data for editing
  @Output() submitClaimDataFrom = new EventEmitter<string>();
  @ViewChild('billingAccordion') billingAccordion!: ElementRef;
  @ViewChild('hospitalizationAccordion') hospitalizationAccordion!: ElementRef;
  @ViewChild('claimBillingAccordion') claimBillingAccordion!: ElementRef;

  claimForm!: FormGroup;
  submitted = false;
  @ViewChild('formModal') formModal!: ElementRef;
  showModal = false;
  // Dropdown options
  defultdisbaledKeys: any;
  formJson: any;
  constructor(private fb: FormBuilder, private dataService: DataService, private sharedService: SharedService) { }

  ngOnInit(): void {
    const policyDetails = this.dataService.claimData()?.claimPolicy ? JSON.parse(JSON.parse(this.dataService.claimData()?.claimPolicy)) : null;
    if (!policyDetails) {
      return
    }
    const claimQuestionsData = this.dataService.claimData()?.claimQuestionsData ? JSON.parse(this.dataService.claimData()?.claimQuestionsData) : null;
    if (!claimQuestionsData) {
      return
    }
    const powerQuestionnaireData = this.mapPowerQuestionnaire(claimQuestionsData);
    const findMember = policyDetails.members?.find((member: any) => member?.party?.partyCode == this.dataService.claimData()?.memberID);

    const preExistingDiseases = this.formatDiseases(this.dataService.claimData().preExistingDiseasesList);
    this.defultdisbaledKeys = {
      "TypeOfClaim": {
        "fieldName": "TypeOfClaim",
        "label": "Type of Claim",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": "Cashless",
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Basic Details"
      },
      "ProductCode": {
        "fieldName": "ProductCode",
        "label": "Product Code",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": policyDetails?.productCode,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Basic Details"
      },


      //   "ChildClaim": {
      //     "fieldName": "ChildClaim",
      //     "label": "Child Claim",
      //     "type": "DROPDOWN",
      //     "mandatory": true,
      //     "answers": "No",
      //     "possibleAnswers": ["Yes", "No"],
      //     "defaultValue": null,
      //     "validPattern": "",
      //     "infoText": null,
      // "disable": true,
      //     "sectionName": "Basic Details"
      //   },

      // "AdditionalClidReferenceNumber": {
      //   "fieldName": "AdditionalClidReferenceNumber",
      //   "label": "Additional CLID Reference Number",
      //   "type": "FREETEXT",
      //   "mandatory": false,
      //   "answers": "21-2025-1002-8457-00006563",
      //   "possibleAnswers": null,
      //   "defaultValue": null,
      //   "validPattern": "",
      //   "infoText": null,
      // "disable": true,
      //   "sectionName": "Basic Details"
      // },

      "HealthCardNumber": {
        "fieldName": "HealthCardNumber",
        "label": "Health Card Number",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": findMember?.memberDetails?.healthCardNumber,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Basic Details"
      },

      "ProductName": {
        "fieldName": "ProductName",
        "label": "Product Name",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": this.dataService.claimData()?.productName,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Basic Details"
      },

      //   "ClaimReason": {
      //     "fieldName": "ClaimReason",
      //     "label": "Claim Reason",
      //     "type": "DROPDOWN",
      //     "mandatory": true,
      //     "answers": "Primary",
      //     "possibleAnswers": ["Primary", "Secondary", "Others"],
      //     "defaultValue": null,
      //     "validPattern": "",
      //     "infoText": null,
      //  "disable": true,
      //     "sectionName": "Basic Details"
      //   },

      "PolicyNumber": {
        "fieldName": "PolicyNumber",
        "label": "Policy Number",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": this.dataService.claimData()?.policyNumber,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Basic Details"
      },
      "PlanName": {
        "fieldName": "PlanName",
        "label": "Plan Name",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": policyDetails?.basicDetails?.plan,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Basic Details"
      },
      "SuspectedHospital": {
        "fieldName": "SuspectedHospital",
        "label": "Suspected Hospital",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": this.dataService.claimData()?.hospitalSuspected ? 'Yes' : 'No',
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Basic Details"
      },
      "BacklistedHospital": {
        "fieldName": "BacklistedHospital",
        "label": "Backlisted Hospital",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": this.dataService.claimData()?.hospitalBlacklisted ? 'Yes' : 'No',
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Basic Details"
      },
      "Pre Existing Diseases": {
        "fieldName": "PreExistingDiseases",
        "label": "Pre Existing Diseases",
        "type": "TEXTAREA",
        "mandatory": false,
        "answers": preExistingDiseases,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Basic Details"
      },

      // "ParentClaimNumber": {
      //   "fieldName": "ParentClaimNumber",
      //   "label": "Parent Claim Number",
      //   "type": "FREETEXT",
      //   "mandatory": false,
      //   "answers": "",
      //   "possibleAnswers": null,
      //   "defaultValue": null,
      //   "validPattern": "",
      //   "infoText": null,
      //   "disable": true,
      //   "sectionName": "Basic Details"
      // },

      "ProposerName": {
        "fieldName": "ProposerName",
        "label": "Proposer Name",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": "Sachin Shantaram Khetle",
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Member Details"
      },

      "PatientName": {
        "fieldName": "PatientName",
        "label": "Patient Name",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": this.dataService.claimData()?.patientName,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Member Details"
      },

      "Age": {
        "fieldName": "Age",
        "label": "Age",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": policyDetails?.basicDetails?.age,
        "possibleAnswers": null,
        "defaultValue": "",
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Member Details"
      },

      // "MobileNumber1": {
      //   "fieldName": "MobileNumber1",
      //   "label": "Mobile Number1",
      //   "type": "FREETEXT",
      //   "mandatory": false,
      //   "answers": policyDetails?.proposerAddress?.contactDetails[1]?.mobileNumber,
      //   "possibleAnswers": null,
      //   "defaultValue": null,
      //   "validPattern": "",
      //   "infoText": null,
      //   "disable": true,
      //   "sectionName": "Member Details"
      // },

      "RiskInceptionDate": {
        "fieldName": "RiskInceptionDate",
        "label": "Risk Inception Date",
        "type": "DATE",
        "mandatory": false,
        "answers": this.formatToISO(policyDetails?.policyInception),
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Member Details"
      },
      "MobileNumber": {
        "fieldName": "MobileNumber",
        "label": "Mobile Number",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": policyDetails?.proposerAddress?.contactDetails[0]?.mobileNumber,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Member Details"
      },

      "MemberPlanName": {
        "fieldName": "MemberPlanName",
        "label": "Member Plan Name",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": policyDetails?.basicDetails?.plan,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Member Details"
      },

      "EmailID": {
        "fieldName": "EmailID",
        "label": "Email ID",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": policyDetails?.proposerAddress?.contactDetails[0]?.email1,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Member Details"
      },

      "RiskExpiryDate": {
        "fieldName": "RiskExpiryDate",
        "label": "Risk Expiry Date",
        "type": "DATE",
        "mandatory": false,
        "answers": this.formatToISO(policyDetails?.policyExpiryDate),
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Member Details"
      },

      "FirstInceptionDate": {
        "fieldName": "FirstInceptionDate",
        "label": "First Inception Date",
        "type": "DATE",
        "mandatory": false,
        "answers": this.formatToISO(policyDetails?.basicDetails?.firstPolicyInceptionDate),
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Member Details"
      },
      "IMD-Code": {
        "fieldName": "IMD-Code",
        "label": "IMD Code",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": this.dataService.claimData()?.idmData?.code,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Member Details"
      },
      "IMD-Name": {
        "fieldName": "IMD-Name",
        "label": "IMD Name",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": this.dataService.claimData()?.idmData?.name,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Member Details"
      },
      "Loss-Ratio": {
        "fieldName": "Loss-Ratio",
        "label": "Loss Ratio",
        "type": "FREETEXT",
        "mandatory": false,
        "answers": this.dataService.claimData()?.idmData?.lossRatio,
        "possibleAnswers": null,
        "defaultValue": null,
        "validPattern": "",
        "infoText": null,
        "disable": true,
        "sectionName": "Member Details"
      },
      ...powerQuestionnaireData
    }

    if (this.claimDataFrom) {
      this.formJson = this.claimDataFrom;
      this.initializeForm();
    }

  }


  initializeForm(): void {
    this.claimForm = this.fb.group({
      // Eligible Covers And Amount
      eligibleCovers: this.fb.group({
        inPatientHospitalization: [false],
        dayCareExpenses: [false],
        ayurvedicHomeopathicHospitalization: [false],
        roadAmbulance: [false],
        maternityExpenses: [false],
        newBornBabyCover: [false],
        bariatricSurgeryCover: [false]
      }),

      // Hospitalization Details
      hospitalizationDetails: this.fb.group({
        dateOfAdmission: ['', Validators.required],
        dateOfDischarge: ['', Validators.required],
        typeOfAdmission: ['', Validators.required],
        diagnosisDescriptionAndICD: ['', Validators.required],
        treatingDoctorName: ['', [Validators.required, Validators.pattern('^[a-zA-Z ]*$')]],
        dateOfDeath: ['', Validators.required],
        ipdNumber: ['', [Validators.pattern('^[0-9]*$')]],
        deathClaim: [false],
        doctorRegistrationNumber: [''],
        doctorId: ['', [Validators.pattern('^[a-zA-Z0-9]*$')]],
        doctorQualifications: ['', [Validators.pattern('^[a-zA-Z, ]*$')]],
        catastropheEvacuationEvent: [''],
        roomType: ['', Validators.required]
      },
        { validators: [this.sharedService.dateRangeValidator.bind(this.sharedService)] }),

      // Processing and Billing Information
      processingBilling: this.fb.group({
        systemOfMedicineUsed: ['', Validators.required],
        dateOfBirth: ['', Validators.required],
        panNumber: ['', [Validators.required, Validators.pattern('^[A-Z]{5}[0-9]{4}[A-Z]{1}$')]],
        nameAsPerPan: ['', [Validators.required, Validators.pattern('^[a-zA-Z ]*$')]],
        aadhaarNo: ['', [Validators.required, Validators.pattern('^[0-9]{12}$')]],
        nameAsPerAadhaar: ['', [Validators.required, Validators.pattern('^[a-zA-Z ]*$')]],
        voterId: ['', [Validators.pattern('^[a-zA-Z]{3}[0-9]{7}$')]],
        drivingLicense: ['', [Validators.pattern('^[A-Z]{2}[0-9]{13}$')]],
        gstin: ['', [Validators.pattern('^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$')]],
        nregaJobCard: ['', [Validators.pattern('^[A-Z0-9-/]*$')]],
        passportNumber: ['', [Validators.pattern('^[A-Z]{1}[0-9]{7}$')]],
        passportFileNo: ['', [Validators.pattern('^[A-Z0-9-/]*$')]]
      }),

      // Claim Billing Details
      claimBilling: this.fb.group({
        billNumber: ['', [Validators.required, Validators.pattern('^[0-9]*$')]],
        serviceDate: [''],
        hospitalGstNumber: ['', [Validators.pattern('^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$')]],
        hsnSacCode: ['', [Validators.pattern('^[0-9]*$')]],
        eligibleRoomRent: ['', [Validators.pattern(/^\d*\.?\d+$/)]],
        gstApplicable: [false, Validators.required],
        deductibleSettledUnderOtherPolicy: ['', [Validators.pattern(/^\d*\.?\d+$/)]],
        notesPriority: ['', [Validators.pattern('^[a-zA-Z ]*$')]],
        description: ['', [Validators.pattern('^[a-zA-Z ]*$')]],
        explanatoryNotes: ['', [Validators.pattern('^[a-zA-Z ]*$')]],
        recommendedFor: ['', [Validators.pattern('^[a-zA-Z ]*$')]],
        referenceType: [''],
        referenceNumber: ['', [Validators.pattern('^[0-9]*$')]],
        author: ['', [Validators.pattern('^[a-zA-Z ]*$')]],
        date: [new Date()],
        time: [new Date()]
      })

    });

    this.setupConditionalValidation();
    if (this.claimDataFrom) {
      this.patchClaimFormValues(this.claimDataFrom);
    }
  }

  setupConditionalValidation(): void {
    // Date of Death is required only if Death Claim is true
    const deathClaimControl = this.claimForm.get('hospitalizationDetails.deathClaim');
    if (deathClaimControl) {
      deathClaimControl.valueChanges.subscribe(value => {
        const dateOfDeathControl = this.claimForm.get('hospitalizationDetails.dateOfDeath');
        if (dateOfDeathControl) {
          if (value) {
            dateOfDeathControl.setValidators([Validators.required]);
          } else {
            dateOfDeathControl.clearValidators();
          }
          dateOfDeathControl.updateValueAndValidity();
        }
      });
    }
  }

  get f() {
    return this.claimForm.controls;
  }

  getFormGroup(groupName: string): FormGroup {
    return this.claimForm.get(groupName) as FormGroup;
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.claimForm.invalid) {
      this.openAccordionIfError()
      this.scrollToFirstError();
      return;
    }
    const completeValue = { ...this.claimForm.value?.claimBilling, ...this.claimForm.value?.hospitalizationDetails, ...this.claimForm.value?.processingBilling }
    console.log('Form Submitted:', completeValue);
    this.submitClaimDataFrom.emit(completeValue);
    this.showModal = false;
  }

  scrollToFirstError(): void {
    const firstElementWithError = document.querySelector('.is-invalid');
    if (firstElementWithError) {
      firstElementWithError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      (firstElementWithError as HTMLElement).focus();
    }
  }

  isFieldInvalid(groupName: string, fieldName: string): boolean {
    const field = this.claimForm.get(`${groupName}.${fieldName}`);
    return !!(field && field.invalid && (field.dirty || field.touched || this.submitted));
  }

  getErrorMessage(groupName: string, fieldName: string): string {
    const field = this.claimForm.get(`${groupName}.${fieldName}`);

    if (field?.errors) {
      if (field.errors['required']) {
        return 'This field is required';
      }
      if (field.errors['pattern']) {
        return 'Invalid format';
      }
    }
    return '';
  }

  resetForm(): void {
    this.submitted = false;
    this.claimForm.reset();
  }

  openAccordionIfError() {
    const billingGroup = this.claimForm.get('processingBilling');
    const hospitalizationGroup = this.claimForm.get('hospitalizationDetails');
    const claimBillingGroup = this.claimForm.get('claimBilling');
    if (billingGroup && billingGroup.invalid) {
      // Open accordion if it’s collapsed
      this.billingAccordion.nativeElement.classList.add('show');
    }

    if (hospitalizationGroup && hospitalizationGroup.invalid) {
      // Open accordion if it’s collapsed
      this.hospitalizationAccordion.nativeElement.classList.add('show');
    }
    if (claimBillingGroup && claimBillingGroup.invalid) {
      // Open accordion if it’s collapsed
      this.claimBillingAccordion.nativeElement.classList.add('show');
    }
  }

  patchClaimFormValues(claimData: any) {
    if (!claimData) return;

    // Hospitalization Details
    this.claimForm.get('hospitalizationDetails')?.patchValue({
      dateOfAdmission: claimData.dateOfAdmission || '',
      dateOfDischarge: claimData.dateOfDischarge || '',
      typeOfAdmission: claimData.typeOfAdmission || '',
      diagnosisDescriptionAndICD: claimData.diagnosisDescriptionAndICD || '',
      treatingDoctorName: claimData.treatingDoctorName || '',
      dateOfDeath: claimData.dateOfDeath || '',
      ipdNumber: claimData.ipdNumber || '',
      deathClaim: claimData.deathClaim ?? false,
      doctorRegistrationNumber: claimData.doctorRegistrationNumber || '',
      doctorId: claimData.doctorId || '',
      doctorQualifications: claimData.doctorQualifications || '',
      catastropheEvacuationEvent: claimData.catastropheEvacuationEvent || '',
      roomType: claimData.roomType || ''
    });

    // Processing and Billing Information
    this.claimForm.get('processingBilling')?.patchValue({
      systemOfMedicineUsed: claimData.systemOfMedicineUsed || '',
      dateOfBirth: claimData.dateOfBirth || '',
      panNumber: claimData.panNumber || '',
      nameAsPerPan: claimData.nameAsPerPan || '',
      aadhaarNo: claimData.aadhaarNo || '',
      nameAsPerAadhaar: claimData.nameAsPerAadhaar || '',
      voterId: claimData.voterId || '',
      drivingLicense: claimData.drivingLicense || '',
      gstin: claimData.gstin || '',
      nregaJobCard: claimData.nregaJobCard || '',
      passportNumber: claimData.passportNumber || '',
      passportFileNo: claimData.passportFileNo || ''
    });

    // Claim Billing Details
    this.claimForm.get('claimBilling')?.patchValue({
      billNumber: claimData.billNumber || '',
      serviceDate: claimData.serviceDate || '',
      hospitalGstNumber: claimData.hospitalGstNumber || '',
      hsnSacCode: claimData.hsnSacCode || '',
      eligibleRoomRent: claimData.eligibleRoomRent || '',
      gstApplicable: claimData.gstApplicable ?? false,
      deductibleSettledUnderOtherPolicy: claimData.deductibleSettledUnderOtherPolicy || '',
      notesPriority: claimData.notesPriority || '',
      description: claimData.description || '',
      explanatoryNotes: claimData.explanatoryNotes || '',
      recommendedFor: claimData.recommendedFor || '',
      referenceType: claimData.referenceType || '',
      referenceNumber: claimData.referenceNumber || '',
      author: claimData.author || '',
      date: claimData.date || '',
      time: claimData.time || ''
    });
  }

  handleAdjudicationData(event: any) {
    this.submitClaimDataFrom.emit(event);
    this.showModal = false;
  }

  closeDynamicForm(event: any) {
    this.showModal = false;
    this.resetForm();
  }

  formatToISO(dateStr: string) {
    if (!dateStr) return null;
    const [day, month, year] = dateStr.split('/');
    return `${year}-${month}-${day}`;  // browser format
  }


  formatDiseases(data: any[]): string {
    if (!data || !data.length) return 'N/A';
    if (!data || data[0].name == "") return 'N/A';
    return data
      .map(({ name, icdCode, date }) => {
        const d = new Date(date);
        if (isNaN(d.getTime())) return `${name} (${icdCode}) - Invalid date`;

        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const yyyy = d.getFullYear();

        return `${name} (${icdCode}) - ${dd}-${mm}-${yyyy}`;
      })
      .join(', ');
  }

  mapPowerQuestionnaire(data: any[]): any {
    const result: any = {};

    data.forEach(item => {
      const fieldName = this.toFieldName(item.name);

      result[fieldName] = {
        fieldName,
        label: item.name,
        type: "FREETEXT",
        mandatory: false,
        answers: item.userInputs?.[0] ?? null,
        possibleAnswers: null,
        defaultValue: null,
        validPattern: '',
        infoText: null,
        disable: true,
        sectionName: 'Power Questionnaire'
      };
    });

    return result;
  }

  toFieldName(name: string): string {
    return name
      .replace(/[^a-zA-Z0-9 ]/g, '') // remove special chars
      .split(' ')
      .map((word, index) =>
        index === 0
          ? word.charAt(0).toUpperCase() + word.slice(1)
          : word.charAt(0).toUpperCase() + word.slice(1)
      )
      .join('');
  }


}