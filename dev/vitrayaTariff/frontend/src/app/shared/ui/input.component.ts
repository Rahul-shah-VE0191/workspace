import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true
    }
  ],
  template: `
    <div class="input-group">
      <label class="input-label" *ngIf="label" [for]="inputId">
        {{ label }}
        <span class="required" *ngIf="required">*</span>
      </label>
      
      <div class="input-wrapper">
        <input
          [id]="inputId"
          [type]="type"
          [placeholder]="placeholder"
          [disabled]="disabled"
          [readonly]="readonly"
          [class]="getInputClasses()"
          [value]="value"
          (input)="onInput($event)"
          (blur)="onBlur()"
          (focus)="onFocus()" />
        
        <div class="input-icon" *ngIf="icon">
          <i [class]="'icon-' + icon"></i>
        </div>
      </div>
      
      <div class="input-error" *ngIf="error">
        {{ error }}
      </div>
      
      <div class="input-help" *ngIf="helpText && !error">
        {{ helpText }}
      </div>
    </div>
  `,
  styles: [`
    .input-group {
      margin-bottom: 24px;
      position: relative;
    }
    
    .input-label {
      display: block;
      margin-bottom: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--text-inverse);
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .required {
      color: #ff4757;
      margin-left: 2px;
    }
    
    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }
    
    .input {
      width: 100%;
      padding: 16px 20px;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      color: var(--text-inverse);
      font-size: 16px;
      font-weight: 500;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      outline: none;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
      position: relative;
      overflow: hidden;
    }
    
    .input::placeholder {
      color: rgba(255, 255, 255, 0.6);
      font-weight: 400;
    }
    
    .input:focus {
      background: rgba(255, 255, 255, 0.15);
      border-color: rgba(102, 51, 255, 0.6);
      box-shadow: 0 8px 32px rgba(102, 51, 255, 0.2);
      transform: translateY(-2px);
    }
    
    .input:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.3);
    }
    
    .input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.1);
    }
    
    .input.error {
      border-color: rgba(255, 71, 87, 0.6);
      background: rgba(255, 71, 87, 0.05);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
    }
    
    .input.error:focus {
      border-color: rgba(255, 71, 87, 0.8);
      box-shadow: 0 8px 32px rgba(255, 71, 87, 0.2);
    }
    
    .input-icon {
      position: absolute;
      right: 16px;
      top: 50%;
      transform: translateY(-50%);
      color: rgba(255, 255, 255, 0.7);
      font-size: 18px;
      transition: color 0.3s ease;
      pointer-events: none;
      z-index: 2;
    }
    
    .input:focus ~ .input-icon {
      color: rgba(102, 51, 255, 0.8);
    }
    
    .input-error {
      margin-top: 8px;
      font-size: 12px;
      color: #ff4757;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 6px;
      margin-left: 4px;
    }
    
    .input-error::before {
      content: '⚠';
      font-size: 14px;
    }
    
    .input-help {
      margin-top: 6px;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.7);
      font-weight: 400;
      margin-left: 4px;
    }
    
    /* Shine effect on hover */
    .input::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 255, 255, 0.2),
        transparent
      );
      transition: left 0.6s ease;
      z-index: 1;
      pointer-events: none;
    }
    
    .input:hover::before {
      left: 100%;
    }
    
    /* Focus glow effect */
    .input:focus::after {
      content: '';
      position: absolute;
      top: -2px;
      left: -2px;
      right: -2px;
      bottom: -2px;
      background: var(--gradient-primary);
      border-radius: inherit;
      z-index: -1;
      filter: blur(8px);
      opacity: 0.3;
    }
    
    /* Enhanced glassmorphism for disabled state */
    .input:disabled::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }
    
    /* Input with icon padding adjustment */
    .input-wrapper:has(.input-icon) .input {
      padding-right: 50px;
    }
    
    /* Animation for input focus */
    @keyframes inputFocus {
      0% {
        transform: translateY(0);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
      }
      100% {
        transform: translateY(-2px);
        box-shadow: 0 8px 32px rgba(102, 51, 255, 0.2);
      }
    }
    
    .input:focus {
      animation: inputFocus 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }
  `]
})
export class InputComponent implements ControlValueAccessor {
  @Input() label?: string;
  @Input() placeholder?: string;
  @Input() type: string = 'text';
  @Input() disabled: boolean = false;
  @Input() readonly: boolean = false;
  @Input() required: boolean = false;
  @Input() error?: string;
  @Input() helpText?: string;
  @Input() icon?: string;
  
  @Output() valueChange = new EventEmitter<string>();

  value: string = '';
  inputId = `input-${Math.random().toString(36).substr(2, 9)}`;

  private onChange = (value: string) => {};
  private onTouched = () => {};

  writeValue(value: string): void {
    this.value = value || '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value = target.value;
    this.onChange(this.value);
    this.valueChange.emit(this.value);
  }

  onBlur(): void {
    this.onTouched();
  }

  onFocus(): void {
    // Focus handling if needed
  }

  getInputClasses(): string {
    let classes = ['input'];
    
    if (this.error) {
      classes.push('error');
    }
    
    return classes.join(' ');
  }
}
