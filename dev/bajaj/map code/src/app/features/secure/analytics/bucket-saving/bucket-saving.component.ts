import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { AnalyticsService } from '../../../../core/services/analytic/analytics.service';
import { Subject, takeUntil } from 'rxjs';
import { APP_ROUTE_CONSTANT } from '../../../../core/constants/app-route-constants';
import { Router } from '@angular/router';



@Component({
  selector: 'app-bucket-saving',
  templateUrl: './bucket-saving.component.html',
  styleUrl: './bucket-saving.component.css'
})
export class BucketSavingComponent implements OnInit {
  bucketData: any;
  claimStartDate: any = 'Start Date';
  claimEndDate: any = 'End Date';
  parentColumns = ['id', 'name'];
  private ngUnsubscribe = new Subject<void>();
  parentData = [
    { id: 1, name: 'Alice', email: 'alice@example.com', age: 25 },
    { id: 2, name: 'Bob', email: 'bob@example.com', age: 30 },
    { id: 3, name: 'Charlie', email: 'charlie@example.com', age: 22 },
    { id: 4, name: 'David', email: 'david@example.com', age: 28 },
    { id: 5, name: 'Eva', email: 'eva@example.com', age: 35 },
  ];
  showTableFlag = true;
  groupedData: any;

  rawEnginesSavingsChart: any;
  irdaiNonPayableSavingsChart: any;
  pmlSavingsChart: any;
  procedureConstructNonPayableSavingsChart: any;
  vneuronSavingsChart: any;
  tariffSavingsChart: any;
  claimDataRange!: FormGroup;
  constructor(public analyticsService: AnalyticsService, private router: Router,) { }
  //  readonly claimDataRange = new FormGroup({
  //     start: new FormControl<Date | null>(null),
  //     end: new FormControl<Date | null>(null),
  //   });

  toggleTableFlag(activeCol: HTMLElement) {
    const isActive = activeCol.classList.contains('active');
    document.querySelectorAll('.col3').forEach(col => col.classList.remove('active'));
    if (!isActive) {
      activeCol.classList.add('active');
    }
  }


  ngOnInit(): void {
    const today = new Date();
    const last30Days = new Date();

    last30Days.setDate(today.getDate() - 30);

    this.claimDataRange = new FormGroup({
      start: new FormControl<Date | null>(last30Days),
      end: new FormControl<Date | null>(today),
    });
    this.getAnalyticsData();
    const CLAIMS_DATA = this.analyticsService.generateRandomClaims(10);
    console.log('CLAIMS_DATA', CLAIMS_DATA);
    this.groupedData = this.analyticsService.groupByAndAverage(CLAIMS_DATA, 'hospitalState');
    this.claimDataRange.valueChanges.pipe(takeUntil(this.ngUnsubscribe)).subscribe((value :any)=> {
      this.claimStartDate = value.start;
      this.claimEndDate = value.end;
      this.getAnalyticsData();
    }); 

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
          this.irdaiNonPayableSavingsChart = this.analyticsService.getGraphDataFromArray('irdaiNonPayableSavings', this.bucketData.trendAnalysis?.irdaiNonPayableSavings);
          this.rawEnginesSavingsChart = this.analyticsService.getGraphDataFromArray('procedureConstructNonPayableSavings', this.bucketData?.trendAnalysis?.rawEnginesSavings);
          this.pmlSavingsChart = this.analyticsService.getGraphDataFromArray('pmlSavings', this.bucketData?.trendAnalysis?.pmlSavings);
          this.procedureConstructNonPayableSavingsChart = this.analyticsService.getGraphDataFromArray('procedureConstructNonPayableSavings', this.bucketData.trendAnalysis?.procedureConstructNonPayableSavings);
          this.vneuronSavingsChart = this.analyticsService.getGraphDataFromArray('vneuronSavings', this.bucketData.trendAnalysis?.vneuronSavings);
          this.tariffSavingsChart = this.analyticsService.getGraphDataFromArray('tariffSavings', this.bucketData.trendAnalysis?.tariffSavings);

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


  //   toggleTableFlag(activeCol: HTMLElement) {
  //   const isActive = activeCol.classList.contains('active');
  //   document.querySelectorAll('.col3').forEach(col => col.classList.remove('active'));
  //   if (!isActive) {
  //     activeCol.classList.add('active');
  //   }
  // }

  formatDateLocal(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  routeClaimDetails(claimDetail: any) {
   const claimId = claimDetail;
    const returnUrl = APP_ROUTE_CONSTANT.CLAIM_DETAILS_URL + '/' + claimId;
                this.router.navigate([returnUrl]);
  }


}