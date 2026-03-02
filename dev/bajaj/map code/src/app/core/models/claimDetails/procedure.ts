export interface Procedure {
    active: boolean;
    benefitCode: string | null;
    deleted: boolean;
    id: number;
    name: string;
    pcsCode: string | null;
    procedureCode: string;
    treatmentType: string | null;
    vneuronSctidCode: string | null;
}