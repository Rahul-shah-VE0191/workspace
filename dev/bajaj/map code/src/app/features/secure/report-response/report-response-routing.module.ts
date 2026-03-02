import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReportResponseComponent } from './report-response.component';
import { ApiResponseTableComponent } from './api-response-table/api-response-table.component';

const routes: Routes = [{ path: '', component: ReportResponseComponent ,
 children: [
    {path: '',component:ApiResponseTableComponent},
    {path: 'log',component:ApiResponseTableComponent},
 ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportResponseRoutingModule { }
