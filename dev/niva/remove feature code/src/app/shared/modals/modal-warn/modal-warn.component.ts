import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-modal-warn',
  templateUrl: './modal-warn.component.html',
  styleUrl: './modal-warn.component.css'
})
export class ModalWarnComponent {
 @Input() isVisible: boolean = true;
  @Input() heading: string = 'Alert';
  @Input() title: string = 'Notification';
  @Input() message: string = '';
  @Input() buttonText: string = 'OK';
  
  @Output() onClose = new EventEmitter<void>();
  @Output() onConfirm = new EventEmitter<void>();

  closeModal() {
    this.isVisible = false;
    this.onClose.emit();
  }

  confirmAction() {
    this.isVisible = false;
    this.onConfirm.emit();
  }

  onBackdropClick(event: Event) {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }
}
