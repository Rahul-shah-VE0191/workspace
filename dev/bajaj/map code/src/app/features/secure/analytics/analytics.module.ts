import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsRoutingModule } from './analytics-routing.module';
import { AnalyticsComponent } from './analytics.component';
import { ClaimAnalyticsComponent } from './claim-analytics/claim-analytics.component';
import { BucketSavingComponent } from './bucket-saving/bucket-saving.component';
import { BarComponent } from './chart/bar/bar.component';
import { LinerComponent } from './chart/liner/liner.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { TopListComponent } from './top-list/top-list.component';
import { ShortTableComponent } from './short-table/short-table.component';
import { MatFormField, MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule, MatDatepickerToggle, MatDateRangeInput, MatDateRangePicker } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MapControlComponent } from './map-control/map-control.component';
import { MapsModule } from '@syncfusion/ej2-angular-maps';
import { IndiaMapComponent } from './india-map/india-map.component';
import { LeafletModule } from '@asymmetrik/ngx-leaflet';





@NgModule({
  declarations: [


    AnalyticsComponent,



    ClaimAnalyticsComponent, BucketSavingComponent, BarComponent, LinerComponent, TopListComponent, ShortTableComponent, MapControlComponent, IndiaMapComponent],
  imports: [
    CommonModule,
    AnalyticsRoutingModule,
    NgxChartsModule,
    MapsModule,
    LeafletModule,
    MatFormField,
    FormsModule,
    ReactiveFormsModule,
    MatDateRangeInput,
    MatDatepickerToggle,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDateRangePicker,
    MatFormFieldModule,
    MatInputModule,

  ]
  ,
})
export class AnalyticsModule { }
