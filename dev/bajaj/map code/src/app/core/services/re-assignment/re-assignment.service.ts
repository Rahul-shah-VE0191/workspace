import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';


type BillReAssignment = {
  bill_line_item: string;
  category: string;
  re_assignment_type: string;
  re_assignment_reasons: string;
  remark: string;
  row_id?: number
};

type TariffReAssignment = {
  category: string;
  bill_line_item: string;
  re_assignment_type: string;
  re_assignment_reasons: string;
  remark: string;
};

type PmlVneuronReAssignment = {
  reassignment_reason: string;
  remark: string;
};
@Injectable({
  providedIn: 'root'
})
export class ReAssignmentService {
  isShowSaveBtn: boolean = false;

  private reassinmentModal = new Subject<any>();
  reassinmentData$ = this.reassinmentModal.asObservable();

  constructor() { }
 updateLocalStorage(newData: any) {
  const STORAGE_KEY = 'reAssignmentData';
  const existingData: any = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');

  // start with base properties
  const merged: any = {
    ...existingData,
    claim_intimation_number: newData.claim_intimation_number || existingData.claim_intimation_number,
    claim_txn_Id: newData.claim_txn_Id || existingData.claim_txn_Id
  };

  // helper to merge one section
  const mergeSection = (key: string) => {
    if (!newData[key]) return;

    const oldSection = merged[key] || { reassigned_rows: [], reasons: [] };
    const oldReasons = oldSection.reasons || [];
    const newReasons = newData[key].reasons || [];

    // ⭐ NEW REASON MERGE LOGIC ⭐
    const mergedReasons = [...oldReasons];

    newReasons.forEach((newR: any) => {
      const index = mergedReasons.findIndex(
        (oldR: any) => oldR.reassignment_reason === newR.reassignment_reason
      );

      if (index !== -1) {
        // update remark only
        mergedReasons[index] = {
          ...mergedReasons[index],
          remark: newR.remark
        };
      } else {
        // add new reason
        mergedReasons.push(newR);
      }
    });

    // final merge for section
    merged[key] = {
      reassigned_rows: Array.from(
        new Set([
          ...(oldSection.reassigned_rows || []),
          ...(newData[key].reassigned_rows || [])
        ])
      ),
      reasons: mergedReasons
    };
  };

  ['bill_re_assignments', 'tariff_re_assignments','pcd_re_assignments', 'pml_re_assignments', 'vneuron_re_assignments']
    .forEach(mergeSection);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
}


  removeItem(): void {
    localStorage.removeItem('reAssignmentData');
  }

  openReassinment(lineItemData: any) {
    this.reassinmentModal.next(lineItemData);
  }


  createClaimObject(
    claimId: string,          // keep string if IDs like “TEST101”
    claimTxnId: number,
    type: 'bill' | 'tariff' | 'pml' | 'vneuron' | 'pcd',
    items: {                  // expected shape of items
      reassigned_rows?: number[];
      reasons?: string[];
      remarks?: string;
    }
  ) {  
    const obj: any = {
      claim_intimation_number: claimId,
      claim_txn_Id: claimTxnId ?? 12345
    };
    // build the payload for each type
    const payload = {
      reassigned_rows: items.reassigned_rows || null,
      reasons: (items.reasons || []).map(reason => ({
        reassignment_reason: reason,
        remark: items.remarks || ''
      }))
    };

    switch (type) {
      case 'bill':
        obj.bill_re_assignments = payload;
        break;
      case 'tariff':
        obj.tariff_re_assignments = payload;
        break;
      case 'pcd':
        obj.pcd_re_assignments = payload;
        break;
      case 'pml':
        obj.pml_re_assignments = payload;
        break;
      case 'vneuron':
        obj.vneuron_re_assignments = payload;
        break;
    }

    this.updateLocalStorage(obj);
  }

}
