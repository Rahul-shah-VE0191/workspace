import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ModalService } from '../modalservice/modal.service';

@Component({
  selector: 'app-modal-popup',
  templateUrl: './modal-popup.component.html',
  styleUrl: './modal-popup.component.css',

})
export class ModalPopupComponent {
  @Input() show = false;
  @Output() close = new EventEmitter<void>();

  constructor(_modalService: ModalService) {
    // Subscribe to modal close events
    _modalService.modalClose$.subscribe((close) => {
      this.show = close;
    });
  }
  onClose() {
    this.close.emit();
  }
}
