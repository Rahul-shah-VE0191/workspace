import { Component, Input, input } from '@angular/core';

@Component({
  selector: 'app-claim-detail-error-screen',
  templateUrl: './claim-detail-error-screen.component.html',
  styleUrl: './claim-detail-error-screen.component.css'
})
export class ClaimDetailErrorScreenComponent {
  @Input() errorMessage: string = '';
  @Input() isBtnShow: boolean = false;

}
