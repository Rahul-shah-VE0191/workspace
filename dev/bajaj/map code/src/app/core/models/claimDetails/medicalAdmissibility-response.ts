import {AdjudicationData} from "./medicalAdmissibility-adjudication-response";
import {DocumentsArray} from "./DocumentsArray";
import {InfoNotFoundVneuron} from "./InfoNotFoundVneuron";
import {DocsNotFound} from "./DocsNotFound";

export interface MedicalAdmissibilityResponse {
    "id": string,
    "referenceClaimId": string,
    "createdOn": string,
    "lastModifiedOn": string,
    "createdBy": string,
    "organization": string,
    "lastModifiedBy": string,
    "lastVerifiedOn": string,
    "patientName": string,
    "procedureCodes": string[],
    "adjudicationResult": string,
    "adjudicationReason": string,
    "status": string,
    "rerunStatus": string,
    "claimNote": string,
    "suspensionReason": string,
    "hospitalCode": string,
    "reportedMonth": string,
    "scheme": string,
    "patient": { "name": string },
    "caseType": string,
    "adjudicationDetails": AdjudicationData,
    "procedureDetails": string,
    "documents": DocumentsArray[],
    "docGroup": string,
    "deleteAfterAdjudication": string,
    "hospitalType": string,
    "annotated": string,
    "annotationId": string,
    "queryType": string,
    "infoNotFound": InfoNotFoundVneuron[],
    "docsNotFound": DocsNotFound[]
}
