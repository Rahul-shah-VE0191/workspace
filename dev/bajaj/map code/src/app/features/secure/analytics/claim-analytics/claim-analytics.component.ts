import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { AnalyticsService } from '../../../../core/services/analytic/analytics.service';
import { Router } from '@angular/router';


@Component({
  selector: 'app-claim-analytics',
  templateUrl: './claim-analytics.component.html',
  styleUrl: './claim-analytics.component.css'
})
export class ClaimAnalyticsComponent implements OnInit {
  claimDataRange!: FormGroup;
  private ngUnsubscribe = new Subject<void>();
  claimStartDate: any = 'Start Date';
  claimEndDate: any = 'End Date';
  bucketData: any;
  graphDataForSaving: any;
  topHospitalMulti: any
  topProcedureMulti: any
  constructor(public analyticsService: AnalyticsService, private router: Router,) { }
  ngOnInit(): void {
    const today = new Date();
    const last30Days = new Date();

    last30Days.setDate(today.getDate() - 30);

    this.claimDataRange = new FormGroup({
      start: new FormControl<Date | null>(last30Days),
      end: new FormControl<Date | null>(today),
    });
    this.getAnalyticsData();
    this.claimDataRange.valueChanges.pipe(takeUntil(this.ngUnsubscribe)).subscribe((value: any) => {
      this.claimStartDate = value.start;
      this.claimEndDate = value.end;
      this.getAnalyticsData();
      this.createSavingGraphData();
      this.createTopHospitalData();
      this. createTopProcedureData() 
    });

    this.createSavingGraphData();
    this.createTopHospitalData();
    this.createTopProcedureData();

  }

  getAnalyticsData() {
    const payload = {
      dateFrom: this.formatDateLocal(this.claimDataRange.value.start),
      dateTo: this.formatDateLocal(this.claimDataRange.value.end),
      page: 1,
      size: 20
    }
    this.analyticsService.postAnalysticData(payload.dateFrom, payload.dateTo, payload.page, payload.size).pipe(takeUntil(this.ngUnsubscribe)).subscribe(
      {
        next: (response: any) => {
          this.bucketData = response?.data;

          this.createSavingGraphData();
          this.createTopHospitalData();
          this.createTopProcedureData();
        },
        error: (error: any) => {
          console.error('Error fetching analytics data:', error);
        },
        complete: () => {
          console.log('Analytics data fetch completed.');
        }
      }
    );
  }


  formatDateLocal(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }


  createSavingGraphData(): void {
    debugger
    const rawEngine = this.bucketData?.claimDataList.reduce((s: any, c: any) => s + (c.rawEngineSavings || 0), 0);
    const tariff = this.bucketData?.claimDataList.reduce((s: any, c: any) => s + (c.tariffSavings || 0), 0);
    const irdai = this.bucketData?.claimDataList.reduce((s: any, c: any) => s + (c.irdaiNonPayableSavings || 0), 0);
    const pml = this.bucketData?.claimDataList.reduce((s: any, c: any) => s + (c.pmlSavings || 0), 0);
    const zonal = this.bucketData?.claimDataList.reduce((s: any, c: any) => s + (c.zonalCopaySavings || 0), 0);
    const mou = this.bucketData?.claimDataList.reduce((s: any, c: any) => s + (c.mouSavings || 0), 0);

    this.graphDataForSaving
      = [
        {
          name: 'Raw Engine',
          series: [
            { name: 'Savings', value: rawEngine }
          ]
        },
        {
          name: 'Tariff',
          series: [
            { name: 'Savings', value: tariff }
          ]
        },
        {
          name: 'IRDAI',
          series: [
            { name: 'Savings', value: irdai }
          ]
        },
        {
          name: 'PML',
          series: [
            { name: 'Savings', value: pml }
          ]
        },
        {
          name: 'Zonal Copay',
          series: [
            { name: 'Savings', value: zonal }
          ]
        },
        {
          name: 'MOU',
          series: [
            { name: 'Savings', value: mou }
          ]
        }
      ];

  }

  createTopHospitalData() {
    const hospitalSavingsMap: Record<string, number> = {};

    this.bucketData?.claimDataList.forEach((c: any) => {
      const hospital = c.hospitalName || 'Unknown';
      const savings = c.totalProvidedSavings ?? 0;

      hospitalSavingsMap[hospital] =
        (hospitalSavingsMap[hospital] || 0) + savings;
    });

    const hospitalList = Object.entries(hospitalSavingsMap).map(
      ([name, savings]) => ({ name, savings })
    );

    hospitalList.sort((a, b) => b.savings - a.savings);
    let topHospitals = hospitalList.slice(0, 5);

    // If total hospitals < 5 → pad with placeholders
    while (topHospitals.length < 5) {
      topHospitals.push({
        name: 'No Data',
        savings: 0
      });
    }

    this.topHospitalMulti = topHospitals.map(h => ({
      name: h.name,
      series: [
        {
          name: 'Total Savings',
          value: h.savings
        }
      ]
    }));

  }


  createTopProcedureData() {

    const procedureCountMap: Record<string, number> = {};
  this.bucketData?.claimDataList.forEach((c:any) => {
  const procedure = c.procedureName || 'Unknown Procedure';
  procedureCountMap[procedure] =
    (procedureCountMap[procedure] || 0) + 1;
});

const procedureList = Object.entries(procedureCountMap).map(
  ([name, count]) => ({ name, count })
);

procedureList.sort((a, b) => b.count - a.count);

let topProcedures = procedureList.slice(0, 5);

while (topProcedures.length < 5) {
  topProcedures.push({
    name: 'No Data',
    count: 0
  });
}


this.topProcedureMulti = topProcedures.map(p => ({
  name: p.name,
  series: [
    {
      name: 'Claim Count',
      value: p.count
    }
  ]
}));
  }


}
