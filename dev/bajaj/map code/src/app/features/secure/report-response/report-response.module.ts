import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportResponseRoutingModule } from './report-response-routing.module';
import { ReportResponseComponent } from './report-response.component';
import { ApiResponseTableComponent } from './api-response-table/api-response-table.component';
import { RequestResponseFilterComponent } from './request-response-filter/request-response-filter.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { JsonViewerComponent } from './json-viewer/json-viewer.component';


@NgModule({
  declarations: [
    ReportResponseComponent,
    ApiResponseTableComponent,
    RequestResponseFilterComponent,
    JsonViewerComponent,
    
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ReportResponseRoutingModule,


  ]
})
export class ReportResponseModule { }
