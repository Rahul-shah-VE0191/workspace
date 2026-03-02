import {Component} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";

@Component({
    selector: 'app-business-report',
    templateUrl: './business-report.component.html',
    styleUrl: './business-report.component.css'
})
export class BusinessReportComponent {
    businessReportSubmitForm: FormGroup = new FormGroup({
        excludeFailed: new FormControl('', [Validators.required]),
        includeInsurer: new FormControl('', [Validators.required]),
        startData: new FormControl('', [Validators.required]),
        endData: new FormControl('', [Validators.required]),
    });

    submitForm() {

    }

}
