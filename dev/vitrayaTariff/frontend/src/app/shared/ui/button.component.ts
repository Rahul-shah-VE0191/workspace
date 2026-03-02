import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button 
      [class]="getButtonClasses()"
      [disabled]="disabled"
      [type]="type">
      <span class="button-content">
        <ng-content></ng-content>
      </span>
      <div class="button-glow"></div>
    </button>
  `,
  styles: [`
    .btn {
      position: relative;
      padding: 12px 24px;
      border: none;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      text-decoration: none;
      outline: none;
      overflow: hidden;
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      transform-style: preserve-3d;
    }
    
    .button-content {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .button-glow {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      border-radius: 12px;
      background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.1), transparent);
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    
    .btn:hover:not(:disabled) {
      transform: translateY(-2px) scale(1.02);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
    }
    
    .btn:hover:not(:disabled) .button-glow {
      opacity: 1;
    }
    
    .btn:active:not(:disabled) {
      transform: translateY(-1px) scale(1.01);
    }
    
    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }
    
    .btn-primary {
      background: var(--primary-gradient);
      color: white;
      box-shadow: 0 8px 32px rgba(99, 102, 241, 0.3);
    }
    
    .btn-primary:hover:not(:disabled) {
      box-shadow: 0 12px 40px rgba(99, 102, 241, 0.4);
    }
    
    .btn-secondary {
      background: rgba(255, 255, 255, 0.1);
      color: var(--text-primary);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.3);
    }
    
    .btn-danger {
      background: var(--danger-gradient);
      color: white;
      box-shadow: 0 8px 32px rgba(239, 68, 68, 0.3);
    }
    
    .btn-success {
      background: var(--success-gradient);
      color: white;
      box-shadow: 0 8px 32px rgba(34, 197, 94, 0.3);
    }
    
    .btn-outline {
      background: transparent;
      border: 2px solid rgba(99, 102, 241, 0.6);
      color: rgba(99, 102, 241, 0.9);
      backdrop-filter: blur(8px);
    }
    
    .btn-outline:hover:not(:disabled) {
      background: rgba(99, 102, 241, 0.1);
      border-color: rgba(99, 102, 241, 0.8);
    }
    
    .btn-small {
      padding: 8px 16px;
      font-size: 12px;
      border-radius: 8px;
    }
    
    .btn-large {
      padding: 16px 32px;
      font-size: 16px;
      border-radius: 16px;
    }
    
    /* Glass morphism effect on focus */
    .btn:focus-visible {
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.3), 0 8px 32px rgba(0, 0, 0, 0.2);
    }
  `]
})
export class ButtonComponent {
  @Input() variant: 'primary' | 'secondary' | 'danger' | 'success' | 'outline' = 'primary';
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Input() disabled: boolean = false;
  @Input() type: 'button' | 'submit' | 'reset' = 'button';

  getButtonClasses(): string {
    let classes = ['btn', `btn-${this.variant}`];
    
    if (this.size !== 'medium') {
      classes.push(`btn-${this.size}`);
    }
    
    return classes.join(' ');
  }
}
