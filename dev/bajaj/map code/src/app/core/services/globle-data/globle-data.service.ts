import { Injectable } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from '../alert.service';
import { ClaimDetailsService } from '../claim-details.service';

@Injectable({
  providedIn: 'root'
})
export class GlobleDataService {

  procedureNamesData: any[] = [];
  icdCodesData: any[] = [];
  private ngUnsubscribe = new Subject<void>();

  constructor(private alertService: AlertService,
    private claimDetailService: ClaimDetailsService) {   
  }

  callProcedureData() {
    this.claimDetailService.getAllProceduresJson().pipe(takeUntil(this.ngUnsubscribe)).subscribe(
      {
        next: (response: any) => {
          const procedureJsonData = JSON.parse(response.procedures);
          this.procedureNamesData = procedureJsonData;
        },
        error: (error: any) => {
          this.alertService.error('Failed to load procedure names.');
        }
      }
    );

    this.claimDetailService.getProcedureIllnessesJson().pipe(takeUntil(this.ngUnsubscribe)).subscribe(response => {
      const procIllnessJsonData = response;
      const illnessOptions = procIllnessJsonData.map((item: any) => {
        return {
          value: item.icd_code,
          label: `${item.name} - ${item.icd_code}`,
        };
      });
      this.icdCodesData = illnessOptions;
    });
  }





}