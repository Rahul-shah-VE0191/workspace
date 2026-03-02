import {ValuesToFind} from "./ValuesToFind";
import {ConditionFound} from "./ConditionFound";

export interface DiagnosisRuleVneuron {
    "operator": string,
    "entityName": string,
    "valuesToFind": ValuesToFind[],
    "documentInclusionList": string[],
    "documentExclusionList": string[],
    "description": string,
    "conditionFound": ConditionFound[],
    "conditionResult": boolean,
    "adjudicationResult": boolean
}