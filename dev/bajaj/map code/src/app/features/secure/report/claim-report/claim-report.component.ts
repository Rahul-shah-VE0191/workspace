import { Component } from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";

@Component({
  selector: 'app-claim-report',
  templateUrl: './claim-report.component.html',
  styleUrl: './claim-report.component.css'
})
export class ClaimReportComponent {
  claimReportSubmitForm: FormGroup = new FormGroup({
    startData: new FormControl('', [Validators.required]),
    endData: new FormControl('', [Validators.required]),
  });

  submitForm() {

  }
}
