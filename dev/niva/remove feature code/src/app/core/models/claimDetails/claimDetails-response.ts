import {TariffDataResponse} from
        "./tariffData-response";
import {TariffPmlDataMargedResponse} from "./tariffPmlDataMarged-response";
import {DocumentsNameWithLocation} from "./DocumentsNameWithLocation";
import {MedicalAdmissibilityResponse} from "./medicalAdmissibility-response";
import {Procedure} from "./procedure";
import {ClaimRiderFlags} from "./claimRiderFlags-response";
import {ErrorMessageLogs} from "./errorMessageLogs-response";

export interface ClaimDetailsResponse {
    id: number,
    intimationNumber: string,
    hospitalId: number,
    insuranceAgencyId: number,
    insurerClaimIdentifier: string,
    dateOfFirstDiagnosis: string,
    roomType: string,
    claimType: string,
    patientName: string,
    patientAge: number,
    dateOfBirth: string,
    active: boolean,
    deleted: boolean,
    dateCreated: string,
    dateUpdated: string,
    dateOfAdmission: string,
    dateOfDischarge: string,
    hospitalName: string,
    hospitalCode: number,
    procedureName: string,
    procedureId: number,
    procedureCode: string,
    productName: string,
    productCode: string,
    claimBillAmountRequested: string,
    amountAfterTariffApplication: string,
    amountAfterMedicalAdmissibility: string,
    amountAfterPolicyrulesApplication: string,
    amountDeductedInPercent: string,
    amountApproved: string,
    billIdentifier: string,
    tariffIdentifier: string,
    medicalIdentifier: string,
    pmlIdentifier: string,
    vneuronRemarks: string,
    vneuronDecision: string,
    tariffData: TariffDataResponse[],
    pmlClaimResult: any,
    tariffPmlDataMerged: TariffPmlDataMargedResponse,
    combinedStatus: string,
    enhancementStatus: string,
    moduleStatus: string,
    adjudicationStatus: string,
    tariffMatchPercentage: string,
    treatmentType: string,
    claimTransactionType: string,
    policyInceptionDate: string,
    policyEndDate: string,
    policyStartDate: string,
    outOfScopeHospital: boolean,
    billParsedConfig: string,
    policyNumber: number,
    responseSentTime: string,
    claimStatus: string,
    policyVariant: string,
    claimRemarks: string,
    insurerRemarks: string,
    insurerStatus: string,
    reasonForHospitalization: string,
    illnessName: string,
    icdCode: string,
    pedList: string,
    pushedToInsurer: boolean,
    baseSumInsured: number,
    remainingSumInsured: number,
    copayZone: string,
    hospitalZone: string,
    coverCode: string,
    claimTAT: string,
    moduleTAT: string,
    reverseFeedStatus: string,
    assigned: boolean,
    assignedBy: string,
    enhancementProcessed: boolean,
    insurerVisible: boolean,
    pmlsuccess: boolean,
    discharge: boolean,
    billFound: boolean,
    documentsNameWithLocation: DocumentsNameWithLocation,
    claimDocumentMaster: any;
    billS3Url: string,
    billDocAvailable: boolean
    billName: string,
    vneuronResponseDTO: MedicalAdmissibilityResponse,
    initialTat: number,
    dischargeTat: number
    claimRejectionReason: string
    queryText: string,
    billRequestedAmount: number,
    billApprovedAmount: number,
    billSavedAmount: number
    procedureList: Procedure[],
    hospitalPayableDeductable: number;
    patientPayableDeductable: number;
    receivedReverseFeed: boolean;
    ucrApplied: boolean;
    claimRiderDetails: ClaimRiderFlags;
    errorMessageLogsList: ErrorMessageLogs;
}
