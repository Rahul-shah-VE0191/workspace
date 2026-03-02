import { Component } from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";

@Component({
  selector: 'app-tariff-testing',
  templateUrl: './tariff-testing.component.html',
  styleUrl: './tariff-testing.component.css'
})
export class TariffTestingComponent {
  tariffTestingForm: FormGroup = new FormGroup({
    startData: new FormControl('', [Validators.required]),
    endData: new FormControl('', [Validators.required]),
  });

  submitForm() {

  }

}
