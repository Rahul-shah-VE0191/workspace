import {Component, OnDestroy, OnInit} from '@angular/core';
import { FormGroup, FormBuilder, Validators} from "@angular/forms";
import {LoaderService} from "../../../../core/services/loader.service";
import {AlertService} from "../../../../core/services/alert.service";
import {ClaimInfo} from "../../../../core/models/claim/claim-info.dto";
import {ClaimIllnessTreatmentDetails} from "../../../../core/models/claim/claim-illness-treatment-details.dto";
import {ClaimAdmissionDetails} from "../../../../core/models/claim/claim-admission-details.dto";
import {Procedure} from "../../../../core/models/claim/procedure.dto";
import {HospitalServiceType} from "../../../../core/models/claim/hospital-service-type.dto";
import {Illness} from "../../../../core/models/claim/iIllness.dto";
import {ClaimRequestBody} from "../../../../core/models/claim/claim-request-body.dto";
import {ClaimRequest} from "../../../../core/models/claim/claim-request.dto";
import {ClaimDetailsService} from "../../../../core/services/claim-details.service";
import {Subject, takeUntil} from "rxjs";
import {RestAPIResponse} from "../../../../core/models/response/rest-api-response";
import {pastDateValidator} from "../../../../../app/validators/dateValidator";
import {fileValidator} from "../../../../../app/validators/fileValidator";
import {payorCodeValidator} from "../../../../../app/validators/appValidator";
import {APP_CONSTANT} from "../../../../core/constants/app-contants";



@Component({
    selector: 'app-create-claim',
    templateUrl: './create-claim.component.html',
    styleUrl: './create-claim.component.css'
})
export class CreateClaimComponent implements OnInit, OnDestroy {
    isSaving: boolean = false;
    claimSubmitForm!: FormGroup;
    selectedFiles: File[] = [];
    initJsonData: Record<string, any> = {};
    procIllnessJsonData: Record<string, any> = {};
    illnesses: any;
    insurers: any;
    procedures: any;
    policies: any;
    hospitals: any;
    hospitalRoomJsonData: Record<string, any> = {};
    roomTypes: any;
    userType: string | null = localStorage.getItem(APP_CONSTANT.USER_TYPE);
    MAX_AMOUNT = APP_CONSTANT.MAX_AMOUNT;
    typeOfHospitalizationList = APP_CONSTANT.TYPE_OF_HOSPITALIZATION_LIST;
    private ngUnsubscribe = new Subject<void>();

    constructor(private fb: FormBuilder, private claimDetailService: ClaimDetailsService,
        private loaderService: LoaderService, private alertService: AlertService) {}


    ngOnInit(): void {
        this.populateDropdowns();
        this.applyFormValidation();
    }

    // Populate All Form Dropdown Fields
    populateDropdowns(): void {
        this.claimDetailService.getFieldsInitValues().pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => {
            this.initJsonData = response;
        });

        this.claimDetailService.getAllInsurersJson().pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => {
            this.insurers = response;
        });
        
        this.claimDetailService.getAllProceduresJson().pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => {
            this.procedures = JSON.parse(response.procedures);
        });

        // this.claimDetailService.getProcedureIllnessesJson().pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => {
        //     this.procIllnessJsonData = JSON.parse(response.prc_illnesses);
        // });

        this.claimDetailService.getAllPoliciessJson().pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => {
            this.policies = JSON.parse(response.policies);
        });

        this.claimDetailService.getAllHospitalsJson().pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => {
            this.hospitals = JSON.parse(response.hospitals);
        });

        // this.claimDetailService.getHospitalRoomTypesJson().pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => {
        //     this.hospitalRoomJsonData = JSON.parse(response.hospital_rooms);
        // });
    }

    applyFormValidation(): void {
        this.claimSubmitForm = this.fb.group({
          claimIntimation: ['', [Validators.required]],
          patientName: ['', [Validators.required]],
          illness: ['', [Validators.required]],
          patientDOB: ['', [Validators.required, pastDateValidator()]],
          hospitalList: ['', [Validators.required]],
          policyName: ['', [Validators.required]],
          remainingSumInsured: ['', [Validators.required]],
          baseSumInsured: ['', [Validators.required]],
          reasonsHospitalized: ['', [Validators.required]],
          procedureList: ['', [Validators.required]],
          roomTypeList: ['', [Validators.required]],
          firstDiagnosis: ['', [Validators.required, pastDateValidator()]],
          dateOfAdmission: ['', [Validators.required]],
          dateOfDischarge: ['', [Validators.required]],
          policyInceptionData: ['', [Validators.required, pastDateValidator()]],
          policyStartData: ['', [Validators.required, pastDateValidator()]],
          policyEndData: ['', [Validators.required]],
          files: [null, [Validators.required, fileValidator()]],
          payorCode: ['', [payorCodeValidator()]]
        });
    }

    getClaimInfoObject(formFieldsValues: any): ClaimInfo{
        return {
            intimationNumber: formFieldsValues.claimIntimation,
            patientName: formFieldsValues.patientName,
            sumInsured:formFieldsValues.baseSumInsured,
            availableSumInsured: formFieldsValues.remainingSumInsured,
            policyName:formFieldsValues.policyName,
            policyInceptionDate:formFieldsValues.policyInceptionData,
            policyStartDate:formFieldsValues.policyStartData,
            policyEndDate:formFieldsValues.policyEndData,
            dob:formFieldsValues.patientDOB
        }
    }

    getClaimIllnessTreatmentDetails(formFieldsValues: any): ClaimIllnessTreatmentDetails{
        return {
            hospitalizationType:formFieldsValues.reasonsHospitalized ,
            lineOfTreatmentDetails:'Surgical',
            dateOfDiagnosis:formFieldsValues.firstDiagnosis
        }
    }

    getClaimAdmissionDetails(formFieldsValues: any) : ClaimAdmissionDetails {
        return {
            admissionDate: formFieldsValues.dateOfAdmission ?? new Date(),
            dischargeDate: formFieldsValues.dateOfDischarge ?? new Date()
        }
    }

    getProcedure(formFieldsValues: any):Procedure {
        return {
            snowmedCode: formFieldsValues.procedureList ?? ''
        }
    }

    getHospitalServiceType(formFieldsValues: any): HospitalServiceType {
        return {
            roomType: formFieldsValues.roomTypeList ?? ''
        }
    }

    getIllness(formFieldsValues: any): Illness {
        return {
            defaultICDCode: formFieldsValues.illness ?? ''
        }
    }

    getClaimRequestBody(formFieldsValues: any): ClaimRequestBody {
        const claimInfo: ClaimInfo = this.getClaimInfoObject(formFieldsValues);
        const claimIllnessTreatmentDetails: ClaimIllnessTreatmentDetails = this.getClaimIllnessTreatmentDetails(formFieldsValues);
        const claimAdmissionDetails : ClaimAdmissionDetails = this.getClaimAdmissionDetails(formFieldsValues);
        const procedure: Procedure = this.getProcedure(formFieldsValues);
        const hospitalServiceType: HospitalServiceType =this.getHospitalServiceType(formFieldsValues);
        const illness: Illness = this.getIllness(formFieldsValues);
        return {
            claimFlowType : "PRE_AUTH",
            claim: claimInfo,
            claimIllnessTreatmentDetails:  claimIllnessTreatmentDetails,
            claimAdmissionDetails:  claimAdmissionDetails,
            procedure:  procedure,
            hospitalServiceType: hospitalServiceType,
            illness:illness
        }
    }

    getClaimObject():string {
        const formFieldsValues = this.claimSubmitForm.value;
        const claimRequestBody: ClaimRequestBody = this.getClaimRequestBody(formFieldsValues);
        const claimRequest: ClaimRequest = {
            request:claimRequestBody,
            providerCode:formFieldsValues.hospitalList,
            requestType :"preauth_request",
            payorCode:formFieldsValues.payorCode ?? ''
        };
        return JSON.stringify(claimRequest);
    }

    // Function to get form value
    submitForm(): void {
        this.isSaving = true;
        if (this.claimSubmitForm.invalid) {
            return;
        }

        const formData = new FormData();
        const claimObject: string = this.getClaimObject();

        formData.append('claimObject', claimObject);
        // Append files
        this.selectedFiles.forEach((file, index) => {
            formData.append('files', file);
        });


        this.loaderService.show('Saving Claim...');
        this.claimDetailService.saveClaim(formData)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        const data = response.data;
                        this.loaderService.hide();
                        this.alertService.success("Claimed created successfully.");
                        this.clearForm();
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                        this.loaderService.hide();
                    }
                },
                error: () => {
                    this.loaderService.hide();
                    this.alertService.error("Oops! Something went wrong.", this.alertService.options);
                    this.clearForm();
                },
                complete: () => {
                    this.loaderService.hide();
                }
            });
    }

    clearForm(): void {
        this.claimSubmitForm.reset(); // resets all fields
        this.selectedFiles = [];
    }


    onFileSelected(event: any) {
        const fileListArray = event.addedFiles;
        //Track file add to file upload validation
        this.claimSubmitForm.get('files')?.setValue(fileListArray);
        this.claimSubmitForm.get('files')?.markAsTouched();
        this.claimSubmitForm.get('files')?.updateValueAndValidity();


        if (fileListArray.length > 0) {
            fileListArray.forEach((Obj: any, index: any) => {
                if (this.selectedFiles) {
                    this.selectedFiles.push(Obj);
                } else {
                    this.selectedFiles = [Obj];
                }
            });
        } else {
            return;
        }
    }

    onProcedureSelected(prc: any) {
        this.illnesses = [];
        //if (this.procIllnessJsonData[prc.target.value] !== undefined) {
        this.claimDetailService.getProcedureIllnessesJson(prc.target.value).pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => {            
                this.procIllnessJsonData = JSON.parse(response.prc_illnesses);
                this.illnesses = this.procIllnessJsonData[prc.target.value].map((item: any) => {
                    return {
                    value: item.icd_code,
                    label: item.name,
                    };
                });
            });
        //}
    }

    onHospitalSelected(hs: any) {
        this.roomTypes =[];
        //if (this.hospitalRoomJsonData[hs.target.value] !== undefined) {
        this.claimDetailService.getHospitalRoomTypesJson(hs.target.value).pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => {
            this.hospitalRoomJsonData = JSON.parse(response.hospital_rooms);
            this.roomTypes = this.hospitalRoomJsonData[hs.target.value].map((item: any) => {
                return {
                value: item.room_type,
                label: item.room_name,
                };
            });

        },
        error => {
          this.roomTypes = [];
        });
        //}
    }

    onRemove(event: any) {
        this.selectedFiles.splice(this.selectedFiles.indexOf(event), 1);

        //Track file removal to file upload validation
        const currentFiles = this.claimSubmitForm.get('files')?.value || [];
        const updatedFiles = currentFiles.filter((f: File) => f !== event);
        this.claimSubmitForm.get('files')?.setValue(updatedFiles);
        this.claimSubmitForm.get('files')?.updateValueAndValidity();
        if (updatedFiles.length === 0) {
          this.claimSubmitForm.get('files')?.setErrors({ required: true });
        }
    }

    ngOnDestroy(): void {
        this.ngUnsubscribe.next();
        this.ngUnsubscribe.complete();
    }

}
