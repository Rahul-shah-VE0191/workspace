import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, state, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  animations: [
    trigger('modalAnimation', [
      state('closed', style({
        opacity: 0,
        transform: 'scale(0.8) translateY(50px)'
      })),
      state('open', style({
        opacity: 1,
        transform: 'scale(1) translateY(0)'
      })),
      transition('closed => open', [
        animate('0.4s cubic-bezier(0.4, 0, 0.2, 1)')
      ]),
      transition('open => closed', [
        animate('0.3s cubic-bezier(0.4, 0, 0.2, 1)')
      ])
    ]),
    trigger('backdropAnimation', [
      state('closed', style({
        opacity: 0
      })),
      state('open', style({
        opacity: 1
      })),
      transition('closed => open', [
        animate('0.3s ease-out')
      ]),
      transition('open => closed', [
        animate('0.3s ease-in')
      ])
    ])
  ],
  template: `
    <div 
      class="modal-backdrop" 
      *ngIf="isOpen"
      [@backdropAnimation]="isOpen ? 'open' : 'closed'"
      (click)="onBackdropClick($event)">
      
      <div 
        class="modal-container"
        [@modalAnimation]="isOpen ? 'open' : 'closed'"
        [class]="getModalClasses()"
        (click)="$event.stopPropagation()">
        
        <!-- Modal Header -->
        <div class="modal-header" *ngIf="title || showCloseButton">
          <div class="modal-title-section">
            <h2 class="modal-title" *ngIf="title">{{ title }}</h2>
            <p class="modal-subtitle" *ngIf="subtitle">{{ subtitle }}</p>
          </div>
          
          <button 
            class="modal-close-btn" 
            *ngIf="showCloseButton"
            (click)="close()"
            aria-label="Close modal">
            <i class="close-icon">✕</i>
          </button>
        </div>
        
        <!-- Modal Content -->
        <div class="modal-content">
          <ng-content></ng-content>
        </div>
        
        <!-- Modal Footer -->
        <div class="modal-footer" *ngIf="showFooter">
          <ng-content select="[slot=footer]"></ng-content>
          
          <div class="default-actions" *ngIf="!hasFooterContent">
            <button 
              class="modal-btn secondary" 
              *ngIf="showCancelButton"
              (click)="cancel()">
              {{ cancelText }}
            </button>
            <button 
              class="modal-btn primary" 
              *ngIf="showConfirmButton"
              (click)="confirm()">
              {{ confirmText }}
            </button>
          </div>
        </div>
        
        <!-- Glass shine effect -->
        <div class="modal-shine"></div>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.4);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      padding: 20px;
      box-sizing: border-box;
    }
    
    .modal-container {
      position: relative;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 24px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
      max-width: 600px;
      width: 100%;
      max-height: 90vh;
      overflow: hidden;
      transform-style: preserve-3d;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .modal-container::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.15) 0%,
        rgba(255, 255, 255, 0.05) 100%
      );
      pointer-events: none;
      border-radius: inherit;
    }
    
    .modal-shine {
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: linear-gradient(
        45deg,
        transparent,
        rgba(255, 255, 255, 0.1),
        transparent
      );
      transform: rotate(45deg) translate(-50%, -50%);
      transition: transform 0.6s ease;
      pointer-events: none;
      opacity: 0;
    }
    
    .modal-container:hover .modal-shine {
      opacity: 1;
      transform: rotate(45deg) translate(50%, 50%);
    }
    
    .modal-header {
      position: relative;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding: 24px 32px 16px;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.1),
        rgba(255, 255, 255, 0.05)
      );
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .modal-title-section {
      flex: 1;
    }
    
    .modal-title {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      color: var(--text-inverse);
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      letter-spacing: -0.025em;
    }
    
    .modal-subtitle {
      margin: 8px 0 0 0;
      font-size: 14px;
      color: var(--text-secondary-inverse);
      font-weight: 400;
      opacity: 0.9;
    }
    
    .modal-close-btn {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 12px;
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s ease;
      margin-left: 16px;
    }
    
    .modal-close-btn:hover {
      background: rgba(255, 71, 87, 0.15);
      border-color: rgba(255, 71, 87, 0.3);
      transform: scale(1.1);
    }
    
    .close-icon {
      color: var(--text-inverse);
      font-size: 16px;
      font-weight: bold;
    }
    
    .modal-content {
      position: relative;
      padding: 24px 32px;
      color: var(--text-inverse);
      line-height: 1.6;
      overflow-y: auto;
      max-height: calc(90vh - 200px);
    }
    
    .modal-footer {
      position: relative;
      padding: 16px 32px 24px;
      background: linear-gradient(
        180deg,
        transparent,
        rgba(255, 255, 255, 0.05)
      );
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .default-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }
    
    .modal-btn {
      padding: 12px 24px;
      border-radius: 16px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      border: 1px solid;
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      position: relative;
      overflow: hidden;
    }
    
    .modal-btn.primary {
      background: var(--gradient-primary);
      border-color: transparent;
      color: white;
      box-shadow: 0 8px 25px rgba(102, 51, 255, 0.3);
    }
    
    .modal-btn.primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 35px rgba(102, 51, 255, 0.4);
    }
    
    .modal-btn.secondary {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.2);
      color: var(--text-inverse);
    }
    
    .modal-btn.secondary:hover {
      background: rgba(255, 255, 255, 0.2);
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    }
    
    /* Modal size variants */
    .modal-small {
      max-width: 400px;
    }
    
    .modal-large {
      max-width: 800px;
    }
    
    .modal-full {
      max-width: 95vw;
      max-height: 95vh;
    }
    
    .modal-full .modal-content {
      max-height: calc(95vh - 200px);
    }
    
    /* Mobile responsiveness */
    @media (max-width: 768px) {
      .modal-backdrop {
        padding: 16px;
      }
      
      .modal-container {
        max-width: 100%;
        margin: 0;
        border-radius: 20px;
      }
      
      .modal-header,
      .modal-content,
      .modal-footer {
        padding-left: 20px;
        padding-right: 20px;
      }
      
      .modal-title {
        font-size: 20px;
      }
      
      .default-actions {
        flex-direction: column;
      }
      
      .modal-btn {
        width: 100%;
        justify-content: center;
      }
    }
    
    /* Animation enhancements */
    .modal-container:hover {
      transform: scale(1.02) rotateX(1deg);
    }
    
    @keyframes modalPulse {
      0%, 100% {
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
      }
      50% {
        box-shadow: 0 20px 60px rgba(102, 51, 255, 0.15);
      }
    }
    
    .modal-container {
      animation: modalPulse 6s ease-in-out infinite;
    }
    
    .modal-container:hover {
      animation-play-state: paused;
    }
  `]
})
export class ModalComponent {
  @Input() isOpen: boolean = false;
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() size: 'small' | 'normal' | 'large' | 'full' = 'normal';
  @Input() showCloseButton: boolean = true;
  @Input() showFooter: boolean = false;
  @Input() showCancelButton: boolean = true;
  @Input() showConfirmButton: boolean = true;
  @Input() cancelText: string = 'Cancel';
  @Input() confirmText: string = 'Confirm';
  @Input() closeOnBackdrop: boolean = true;
  
  @Output() closeModal = new EventEmitter<void>();
  @Output() confirmAction = new EventEmitter<void>();
  @Output() cancelAction = new EventEmitter<void>();

  hasFooterContent = false;

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKey(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (this.isOpen) {
      this.close();
    }
  }

  getModalClasses(): string {
    const classes = ['modal'];
    
    switch (this.size) {
      case 'small':
        classes.push('modal-small');
        break;
      case 'large':
        classes.push('modal-large');
        break;
      case 'full':
        classes.push('modal-full');
        break;
    }
    
    return classes.join(' ');
  }

  onBackdropClick(event: MouseEvent): void {
    if (this.closeOnBackdrop && event.target === event.currentTarget) {
      this.close();
    }
  }

  close(): void {
    this.closeModal.emit();
  }

  confirm(): void {
    this.confirmAction.emit();
  }

  cancel(): void {
    this.cancelAction.emit();
  }
}
