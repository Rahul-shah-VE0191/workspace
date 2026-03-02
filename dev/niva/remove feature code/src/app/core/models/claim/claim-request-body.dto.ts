import {ClaimInfo} from "./claim-info.dto";
import {ClaimIllnessTreatmentDetails} from "./claim-illness-treatment-details.dto";
import {ClaimAdmissionDetails} from "./claim-admission-details.dto";
import {Procedure} from "./procedure.dto";
import {HospitalServiceType} from "./hospital-service-type.dto";
import {DocumentMasterList} from "./document-master-list.dto";
import {Illness} from "./iIllness.dto";

export interface ClaimRequestBody {
    claimFlowType: string;
    claim: ClaimInfo; 
    claimIllnessTreatmentDetails: ClaimIllnessTreatmentDetails;
    claimAdmissionDetails: ClaimAdmissionDetails; 
    procedure: Procedure; 
    hospitalServiceType:HospitalServiceType;
    //documentMasterList: DocumentMasterList[];
    illness:Illness;
}