import { Routes } from '@angular/router';
import { CustomerListComponent } from './components/customer-list/customer-list.component';
import { CustomerCreateComponent } from './components/customer-create/customer-create.component';
import { CustomerEditComponent } from './components/customer-edit/customer-edit.component';
import { CustomerDetailsComponent } from './components/customer-details/customer-details.component';
import { LoginComponent } from './feature/login/login.component';
import { SignupComponent } from './feature/signup/signup.component';
import { AboutComponent } from './pages/about/about.component';
import { PdfViewerComponent } from './feature/pdf-viewer/pdf-viewer.component';
import { ExcelDemoComponent } from './feature/excel-table/excel-demo/excel-demo.component';
import { Demotable2Component } from './feature/excel-table/demotable2/demotable2.component';
import { SpreadsheetComponent } from './feature/spreadsheet/spreadsheet.component';
import { PdfJustviewComponent } from './feature/pdf-justview/pdf-justview.component';
import { CustomPaginationComponent } from './feature/custom-pagination/custom-pagination.component';
import { FoodListComponent } from './feature/food-list/food-list.component';


export const routes: Routes = [
    {
        path: "",
        component: LoginComponent
    },
    {
        path: "signup",
        component: SignupComponent
    },
    {
        path: "customers",
        component: CustomerListComponent
    },
    {
        path: "create",
        component: CustomerCreateComponent
    },
    {
        path: "edit/:id",
        component: CustomerEditComponent
    },
    {
        path: "details/:id",
        component: CustomerDetailsComponent
    },
    {
        path: "login",
        component: LoginComponent
    },
    {
        path: "about",
        component: AboutComponent
    },
    {
        path: "pdf-viewer",
        component: PdfViewerComponent
    },
    {
        path: "excel-demo",
        component: ExcelDemoComponent
    },
    {
        path: "excel-demo2",
        component: Demotable2Component
    },

    {
        path: "excel-demo2",
        component: Demotable2Component
    },
    {
        path: "spreadsheet",
        component: SpreadsheetComponent
    },
    {
        path: "doc-view",
        component: PdfJustviewComponent
    }
    ,
    {
        path: "custom-pagination",
        component: CustomPaginationComponent
    },
    {
        path: "food-list",
        component: FoodListComponent
    }










];
