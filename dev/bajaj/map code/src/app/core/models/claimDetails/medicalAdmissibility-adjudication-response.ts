import {Diagnosis} from "./Diagnosis";
import {VneuronDocuments} from "./VneuronDocuments";
import {ClinicalAttributesVneuron} from "./ClinicalAttributesVneuron";
import {DiagnosisRuleVneuron} from "./DiagnosisRuleVneuron";
import {ValuesToFind} from "./ValuesToFind";
import {ConditionFound} from "./ConditionFound";

interface StatementsArray {
    "booleanOperator": null,
    "statements": null,
    "valuesToFind": ValuesToFind[],
    "conditionFound": ConditionFound[],
    "documentInclusionList": string[],
    "numberOfValues": number,
    "entityName": string,
    "conditionResult": string,
    "operator": string,
    "documentExclusionList": string[],
    "valueToCompare": string,
    "value": number,
    "description": string

}

interface DocumentRule {
    "booleanOperator": string,
    "statements": StatementsArray[],
    "adjudicationResult": string
}

interface ClinicalTermsRule {
    "adjudicationResult": string,
    "booleanOperator": string,
    "statements": string
}

interface MedicalAdmissibilityAdjudicationResponse {
    "primary": string,
    "name": string,
    "ruleId": string,
    "referenceProcedureCode": string,
    "queryResponse": {
        "requestAdditionalDocuments": string
    },
    "adjudicationReason": string,
    "procedureProtocolQuestions": string,
    "procedures": string[],
    "diagnoses": Diagnosis[],
    "evidence": string[],
    "document": VneuronDocuments[],
    "tissue": string[],
    "drug": string[],
    "clinicalAttribute": ClinicalAttributesVneuron[],
    "adjudicationResult": string,
    "procedureRule": {},
    "diagnosisRule": DiagnosisRuleVneuron,
    "documentRule": DocumentRule,
    "clinicalTermsRule": ClinicalTermsRule,
    "verificationResponse": string,
    "queryDocumentResponse": string
}

export interface AdjudicationData {
    [key: string]: any;
}
