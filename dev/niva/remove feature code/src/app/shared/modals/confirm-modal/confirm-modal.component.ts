import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, Renderer2 } from '@angular/core';
export interface ModalButton {
  text: string;
  class?: string;
  type?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';
  icon?: string;
  disabled?: boolean;
}

export interface ModalConfig {
  title?: string;
  message?: string;
  type?: 'success' | 'error' | 'warning' | 'info' | 'question';
  size?: 'small' | 'medium' | 'large';
  showCloseButton?: boolean;
  backdrop?: boolean;
  animation?: boolean;
}
@Component({
  selector: 'app-confirm-modal',
  templateUrl: './confirm-modal.component.html',
  styleUrl: './confirm-modal.component.css'
})
export class ConfirmModalComponent implements OnInit, OnDestroy {
  @Input() isVisible: boolean = false;
  @Input() config: ModalConfig = {};
  @Input() message: string = '';
  @Input() buttons: ModalButton[] = [];
  
  @Output() buttonClicked = new EventEmitter<{ index: number, button: ModalButton }>();
  @Output() modalClosed = new EventEmitter<void>();
  @Output() backdropClicked = new EventEmitter<void>();

  showModal: boolean = false;
  hasCustomContent: boolean = false;

  constructor(
    private elementRef: ElementRef, 
    private renderer: Renderer2
  ) {
    // Set default buttons if none provided
    // debugger
    if (this.buttons.length === 0) {
      this.buttons = [
        { text: 'Cancel', type: 'secondary' },
        { text: 'Confirm', type: 'primary' }
      ];
    }
  }

  ngOnInit() {
    this.hasCustomContent = this.elementRef.nativeElement.querySelector('ng-content') !== null;
    
    // Handle ESC key
    this.renderer.listen('document', 'keydown', (event: KeyboardEvent) => {
      if (event.key === 'Escape' && this.isVisible) {
        this.onClose();
      }
    });

    // Prevent body scroll when modal is open
    if (this.isVisible) {
      this.preventBodyScroll();
    }
  }

  ngOnDestroy() {
    this.allowBodyScroll();
  }

  ngOnChanges() {
    if (this.isVisible) {
      setTimeout(() => {
        this.showModal = true;
        this.preventBodyScroll();
      }, 10);
    } else {
      this.showModal = false;
      this.allowBodyScroll();
    }
  }

  get modalSizeClass(): string {
    const size = this.config.size || 'medium';
    return `modal-${size}`;
  }

  get headerTypeClass(): string {
    const type = this.config.type || 'question';
    return `header-${type}`;
  }

  getIconClass(): string {
    const iconMap = {
      success: 'icon-success',
      error: 'icon-error',
      warning: 'icon-warning',
      info: 'icon-info',
      question: 'icon-question'
    };
    return iconMap[this.config.type || 'question'] || 'icon-question';
  }

  getButtonClass(button: ModalButton): string {
    const baseClass = 'modal-btn btn';
    const typeClass = button.type ? `btn-${button.type}` : 'btn-secondary';
    const customClass = button.class || '';
    return `${baseClass} ${typeClass} ${customClass}`.trim();
  }

  onButtonClick(index: number, button: ModalButton) {
    if (!button.disabled) {
      this.buttonClicked.emit({ index, button });
    }
  }

  onClose() {
    this.modalClosed.emit();
  }

  onBackdropClick(event: MouseEvent) {
    if (this.config.backdrop !== false) {
      this.backdropClicked.emit();
    }
  }

  private preventBodyScroll() {
    this.renderer.addClass(document.body, 'modal-open');
  }

  private allowBodyScroll() {
    this.renderer.removeClass(document.body, 'modal-open');
  }

  // Public methods for programmatic control
  public show() {
    this.isVisible = true;
    this.ngOnChanges();
  }

  public hide() {
    this.isVisible = false;
    this.ngOnChanges();
  }
}
