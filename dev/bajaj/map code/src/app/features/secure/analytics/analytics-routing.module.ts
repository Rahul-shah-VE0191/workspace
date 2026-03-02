import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BucketSavingComponent } from './bucket-saving/bucket-saving.component';
import { ClaimDetailsComponent } from '../claims/claim-details/claim-details.component';
import { ClaimAnalyticsComponent } from './claim-analytics/claim-analytics.component';
import { AnalyticsComponent } from './analytics.component';

const routes: Routes = [{
  path: '',
  component: AnalyticsComponent,
  children: [
 {
          path: '',
          component: BucketSavingComponent,
      }, {
          path: 'claim-analytics',
          component: ClaimAnalyticsComponent
      },
      {
          path: 'bucket-saving',
          component: BucketSavingComponent,
      }
  ]
}];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AnalyticsRoutingModule { }
