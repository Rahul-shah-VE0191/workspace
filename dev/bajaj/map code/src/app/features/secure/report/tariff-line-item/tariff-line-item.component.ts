import { Component } from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";

@Component({
  selector: 'app-tariff-line-item',
  templateUrl: './tariff-line-item.component.html',
  styleUrl: './tariff-line-item.component.css'
})
export class TariffLineItemComponent {
  tariffLineReportForm: FormGroup = new FormGroup({
    startData: new FormControl('', [Validators.required]),
    endData: new FormControl('', [Validators.required]),
  });

  submitForm() {

  }

}
