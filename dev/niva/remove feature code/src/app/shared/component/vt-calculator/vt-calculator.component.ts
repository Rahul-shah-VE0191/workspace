import { Component, HostListener } from '@angular/core';

@Component({
  selector: 'app-vt-calculator',
  templateUrl: './vt-calculator.component.html',
  styleUrl: './vt-calculator.component.css'
})
export class VtCalculatorComponent {
  display: string = '0';
  prevValue: number | null = null;
  operation: string | null = null;
  waitingForOperand: boolean = false;
  currentExpression: string = '';
  width = 340;
  top = 100;
  left = 100;

  private dragging = false;
  private startX = 0;
  private startY = 0;

  private resizing = false;
  private startWidth = 0;

height = 520;


private resizeDir: 'right' | 'bottom' | 'corner' = 'right';


private startHeight = 0;

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent): void {
    const key = event.key;

    // Prevent default for calculator keys
    if (/^[0-9]$/.test(key) || ['+', '-', '*', '/', '%', '.', 'Enter', 'Escape', 'Backspace'].includes(key)) {
      event.preventDefault();
    }

    // Number keys (0-9)
    if (/^[0-9]$/.test(key)) {
      this.inputDigit(parseInt(key));
    }
    // Decimal point
    else if (key === '.' || key === ',') {
      this.inputDecimal();
    }
    // Operations
    else if (key === '+') {
      this.performOperation('+');
    }
    else if (key === '-') {
      this.performOperation('-');
    }
    else if (key === '*' || key === 'x' || key === 'X') {
      this.performOperation('*');
    }
    else if (key === '/') {
      this.performOperation('/');
    }
    else if (key === '%') {
      this.performOperation('%');
    }
    // Equals
    else if (key === 'Enter' || key === '=') {
      this.performOperation('=');
    }
    // Clear
    else if (key === 'Escape' || key === 'c' || key === 'C') {
      this.clear();
    }
    // Backspace
    else if (key === 'Backspace') {
      this.backspace();
    }
  }

  inputDigit(digit: number): void {
    if (this.waitingForOperand) {
      this.display = String(digit);
      this.waitingForOperand = false;
    } else {
      this.display = this.display === '0' ? String(digit) : this.display + digit;
    }
    this.updateExpression();
  }

  inputDecimal(): void {
    if (this.waitingForOperand) {
      this.display = '0.';
      this.waitingForOperand = false;
    } else if (this.display.indexOf('.') === -1) {
      this.display = this.display + '.';
    }
    this.updateExpression();
  }

  clear(): void {
    this.display = '0';
    this.prevValue = null;
    this.operation = null;
    this.waitingForOperand = false;
    this.currentExpression = '';
  }

  performOperation(nextOperation: string): void {
    const inputValue = parseFloat(this.display);

    if (this.prevValue === null) {
      this.prevValue = inputValue;
      if (nextOperation !== '=') {
        this.currentExpression = `${inputValue} ${this.getOperatorSymbol(nextOperation)}`;
      }
    } else if (this.operation) {
      const currentValue = this.prevValue || 0;
      let newValue = currentValue;

      switch (this.operation) {
        case '+':
          newValue = currentValue + inputValue;
          break;
        case '-':
          newValue = currentValue - inputValue;
          break;
        case '*':
          newValue = currentValue * inputValue;
          break;
        case '/':
          newValue = currentValue / inputValue;
          break;
        case '%':
          newValue = currentValue % inputValue;
          break;
      }

      if (nextOperation === '=') {
        this.currentExpression = `${currentValue} ${this.getOperatorSymbol(this.operation)} ${inputValue} =`;
      } else {
        this.currentExpression = `${newValue} ${this.getOperatorSymbol(nextOperation)}`;
      }

      this.display = String(newValue);
      this.prevValue = newValue;
    }

    this.waitingForOperand = true;
    this.operation = nextOperation === '=' ? null : nextOperation;
  }

  toggleSign(): void {
    const newValue = parseFloat(this.display) * -1;
    this.display = String(newValue);
    this.updateExpression();
  }

  backspace(): void {
    if (!this.waitingForOperand) {
      const newDisplay = this.display.slice(0, -1);
      this.display = newDisplay === '' || newDisplay === '-' ? '0' : newDisplay;
      this.updateExpression();
    }
  }

  getOperatorSymbol(op: string): string {
    switch (op) {
      case '+': return '+';
      case '-': return '-';
      case '*': return '×';
      case '/': return '÷';
      case '%': return '%';
      default: return '';
    }
  }

  updateExpression(): void {
    if (this.prevValue !== null && this.operation && !this.waitingForOperand) {
      this.currentExpression = `${this.prevValue} ${this.getOperatorSymbol(this.operation)} ${this.display}`;
    }
  }

  isOperatorActive(op: string): boolean {
    return this.operation === op && this.waitingForOperand;
  }


  startDrag(event: MouseEvent) {
    this.dragging = true;
    this.startX = event.clientX - this.left;
    this.startY = event.clientY - this.top;

    document.addEventListener('mousemove', this.onDrag);
    document.addEventListener('mouseup', this.stopDrag);
  }

  onDrag = (event: MouseEvent) => {
    if (!this.dragging) return;
    this.left = event.clientX - this.startX;
    this.top = event.clientY - this.startY;
  }

  stopDrag = () => {
    this.dragging = false;
    document.removeEventListener('mousemove', this.onDrag);
    document.removeEventListener('mouseup', this.stopDrag);
  }




/* ---------- RESIZE START ---------- */
startResize(event: MouseEvent, dir: 'right' | 'bottom' | 'corner') {
  event.stopPropagation(); // prevent drag
  this.resizing = true;
  this.resizeDir = dir;

  this.startX = event.clientX;
  this.startY = event.clientY;
  this.startWidth = this.width;
  this.startHeight = this.height;

  document.addEventListener('mousemove', this.onResize);
  document.addEventListener('mouseup', this.stopResize);
}

/* ---------- RESIZE MOVE ---------- */
onResize = (event: MouseEvent) => {
  if (!this.resizing) return;

  const dx = event.clientX - this.startX;
  const dy = event.clientY - this.startY;

  if (this.resizeDir === 'right' || this.resizeDir === 'corner') {
    let newWidth = this.startWidth + dx;
    this.width = Math.min(Math.max(newWidth, 280), 520);
  }

  if (this.resizeDir === 'bottom' || this.resizeDir === 'corner') {
    let newHeight = this.startHeight + dy;
    this.height = Math.min(Math.max(newHeight, 420), 720);
  }
};

/* ---------- RESIZE STOP ---------- */
stopResize = () => {
  this.resizing = false;
  document.removeEventListener('mousemove', this.onResize);
  document.removeEventListener('mouseup', this.stopResize);
};


}