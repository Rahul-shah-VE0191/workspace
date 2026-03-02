import { Component } from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";

@Component({
  selector: 'app-stage-wise-claim-report',
  templateUrl: './stage-wise-claim-report.component.html',
  styleUrl: './stage-wise-claim-report.component.css'
})
export class StageWiseClaimReportComponent {

  stageWiseClaimReportForm: FormGroup = new FormGroup({
    startData: new FormControl('', [Validators.required]),
    endData: new FormControl('', [Validators.required]),
  });

  submitForm() {

  }

}
