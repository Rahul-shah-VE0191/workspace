import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-claim-details-summery',
  templateUrl: './claim-details-summery.component.html',
  styleUrl: './claim-details-summery.component.css'
})
export class ClaimDetailsSummeryComponent implements OnInit {
  @Input() claimData: any;
  @Input() otherDetails: any;
  tableData: any[] = [];
  history: any;
  historyToggle: boolean = false;

  ngOnInit(): void {   
    const hasNonEmptyCategory = this.otherDetails?.some((item: any) => Array.isArray(item.values) && item.values.length > 0);
    const irdaiPayable = this.checkAnyTrue(this.claimData?.tariffData, ['insurer_irdai_payable', 'irdai_payable']);
    const medical = this.checkAnyTrue(this.claimData?.tariffData, ['insurer_procedure_construct_payable', 'procedure_construct_payable']);  
    this.history = this.claimData?.claimHistory ? JSON.parse(this.claimData?.claimHistory) : null;
    const wp = !this.claimData?.pmlClaimResult?.max_wp_months ? 'Not Applicable' : `${this.claimData?.pmlClaimResult?.max_wp_months} Year`;
    // const medicalrulesDoc 
    const vneuronProcedureCode = this.claimData?.vneuronResponseDTO?.procedureCodes[0];
    const rulesData = this.claimData?.vneuronResponseDTO?.adjudicationDetails?.[vneuronProcedureCode] || null;
   const resultdoc = (() => {
     const items = rulesData?.document
       ?.filter((item: any) =>
         item.found === true &&        
         item.standardName && item.standardName.trim() !== ""
       );

     if (!items || items.length === 0) {
       return "Not found";
     }
     return items.map((i: any) => i.standardName).join(", ");
   })();
    this.tableData = [
      { description: 'Product Level Checkpoints', isSection: true },
      { description: 'Product Name', value:`${this.claimData['productName']} :${this.claimData['plan'] ? this.claimData['plan'] : 'N/A'}`, dataSource: 'Bajaj ' },
      { description: 'Business Type', value: 'Own Renewal', dataSource: 'Bajaj ' },
      { description: 'Policy Duration', value: this.getPolicyDurationInYears(this.claimData['policyInceptionDate'], this.claimData['policyEndDate']), dataSource: 'Bajaj ' },
      { description: 'Previous policy in case of portability', value: 'Not Found in API', dataSource: 'Bajaj ' },
      { description: 'Earlier Claims', value: 'history', dataSource: 'Bajaj ' },
      { description: 'Member level exclusion', value: 'Not Found in API', dataSource: 'Bajaj ' },
      { description: 'Past Non Disclosure', value: 'Not Found in API', dataSource: '' },
      { description: 'Claim in first year', value: this.claimData['claimInFirstYear'] ? 'Yes' : 'No', dataSource: 'Bajaj ' },

      { description: 'Admissibility Level Checkpoints', isSection: true },
      { description: 'Diagnosis', value: this.claimData['illnessName'] ?? 'N/A', dataSource: 'Vitraya' },
      { description: 'Treatment line in accordance with Diagnosis', value: this.claimData['procedureName'] ?? 'N/A', dataSource: 'Vitraya' },
      { description: 'Investigations supporting the Diagnosis', value: resultdoc, dataSource: 'Vitraya' },
      { description: 'Treatment protocol as per available reference material', value: 'NHA Guidelines', dataSource: 'Vitraya' },
      { description: 'Waiting Period if applicable', value: wp, dataSource: 'Vitraya' },
      { description: 'Applicable Sum Insured', value: this.claimData['pmlClaimResult']['total_considered_si'] ?? 'N/A', dataSource: 'Vitraya' },
      { description: 'Applicable Cumulative Bonus', value: this.claimData?.availableCB ?? 'N/A', dataSource: 'Vitraya' },

      { description: 'Approval Level Checkpoints', isSection: true },
      { description: 'Room Eligibility', value: this.claimData?.pmlClaimResult?.eligibleRoomRentLimitApplied ? this.claimData?.pmlClaimResult?.eligibleRoomRentLimitApplied : 'Not Applicable', dataSource: 'Bajaj' },
      // { description: 'Copay', value: this.claimData['copay'] ?? 'N/A', dataSource: 'Vitraya' },
      { description: 'Voluntary Copay', value: this.claimData?.tariffPmlDataMerged['claimVoluntaryCopay'] ? `${this.claimData?.tariffPmlDataMerged['claimVoluntaryCopay']} % ` : 'N/A', dataSource: 'Vitraya' },
      { description: 'Zonal Copay', value: this.claimData?.tariffPmlDataMerged['claimZonalCopay'] ? `${this.claimData?.tariffPmlDataMerged['claimZonalCopay']} % ` : 'N/A', dataSource: 'Vitraya' },
      { description: 'Mandatory Copay', value: this.claimData?.tariffPmlDataMerged['claimMandatoryCopay'] ? `${this.claimData?.tariffPmlDataMerged['claimMandatoryCopay']} % ` : 'N/A', dataSource: 'Vitraya' },
      { description: 'Sublimit at Policy and member level', value: this.claimData?.pmlClaimResult?.procedureSubmitLimitApplied ? this.claimData?.pmlClaimResult?.procedureSubmitLimitApplied : 'Not Applicable', dataSource: 'Vitraya' },
      { description: 'Hospital Tariff match (Y/N)', value: hasNonEmptyCategory ? 'Yes' : 'No', dataSource: 'Vitraya' },
      { description: 'Hospital Stay in accordance with Diagnosis', value: this.filterRoomRentWithFalsePayable(this.claimData.tariffData) ? "Yes" : "No", dataSource: 'Vitraya' },
      { description: 'Irrelevant / excess investigations', value: irdaiPayable ? "Yes" : "No", dataSource: 'Vitraya' },
      { description: 'Irrelevant / excess Doctor Visits', value: medical ? "Yes" : "No", dataSource: 'Vitraya' },
      { description: 'NPPA Deductions to be mentioned in comments', value: '', dataSource: 'Vitraya' }
    ];
  }

  isNumber(value: any): boolean {
    if (value === 0 || value === '0') return false;
    return typeof value === 'number' && !isNaN(value);
  }

  formatZeroValue(value: any): string | number {
    // Convert to number if possible
    const num = parseFloat(value);

    // Check if valid number and exactly 0
    if (!isNaN(num) && num === 0) {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
      }).format(0);
    }

    // Otherwise, return original value
    return value;
  }


  getPolicyDurationInYears(startDate: string, endDate: string) {
    const start = new Date(startDate);
    const end = new Date(endDate);   
    // Calculate difference in milliseconds
    const diffInMs = end.getTime() - start.getTime();

    // Convert milliseconds to years (approx.)
    const diffInYears = diffInMs / (1000 * 60 * 60 * 24 * 365);

    // Round to nearest integer (optional)
    return `${Math.round(diffInYears)} years`;
  }

  checkAnyTrue(data: any[], keys: string | string[]): boolean {  
    if (!Array.isArray(data) || !keys) return false;
    const keyList = Array.isArray(keys) ? keys : [keys];
    return data.some(item =>
      keyList.some(key => item?.[key] === false)
    );
  }


  filterRoomRentWithFalsePayable(data: any[]): boolean {
if (!Array.isArray(data) || data.length === 0) return false;
  return data.some(item =>
    item.master_category === "Room Rent" &&
    (
      item.insurer_procedure_construct_payable === false ||
      item.procedure_construct_payable === false
    )
  ); 
  }
}
