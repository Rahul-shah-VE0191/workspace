import { Component, ElementRef, EventEmitter, forwardRef, Input, input, Output, ViewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-vt-date-picker',
  templateUrl: './vt-date-picker.component.html',
  styleUrl: './vt-date-picker.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => VtDatePickerComponent),
      multi: true
    }
  ]
})
export class VtDatePickerComponent implements ControlValueAccessor {
  @Input() placeholder: string = 'DD/MMM/YYYY';
  @Input() tabindex: number = 0;
  @ViewChild('hiddenInput') hiddenInput!: ElementRef<HTMLInputElement>;
  @Output() blurEvent: any = new EventEmitter<void>();
  displayValue: string = ''; // shown as dd/MMM/yyyy
  innerValue: string = ''; // stored as yyyy-MM-dd for <input type="date">
  isDisabled = false;

  private onChange: any = () => { };
  private onTouched: any = () => { };

  // Called when external value (ngModel/formControl) changes
  writeValue(value: string | null): void {
    if (!value) {
      this.displayValue = '';
      this.innerValue = '';
      return;
    }

    // Expect format: dd/MMM/yyyy
    const [day, mon, year] = value.split('/');
    const monthNum = mon;
    this.innerValue = `${year}-${monthNum}-${day}`;
    this.displayValue = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
  }

  openPicker(event?: MouseEvent): void {
    event?.stopPropagation();

    if (this.isDisabled) return;

    // Set current value into native picker
    const input = this.hiddenInput.nativeElement;
    if (this.innerValue) {
      input.value = this.innerValue; // preselect same month/date
    } else {
      input.value = ''; // open with no preselection
    }

    input.showPicker();
  }

  onHiddenDateChange(event: any): void {
    const val = event.target.value; // yyyy-MM-dd

    if (val) {
      const [year, month, day] = val.split('-');
      const monthName = this.getMonthName(month);
      const formatted = `${day}/${month}/${year}`; // dd/MMM/yyyy
      this.displayValue = formatted;
      this.innerValue = val;
      this.onChange(formatted);
    } else {
      this.displayValue = '';
      this.onChange(null);
    }
  }

  private getMonthName(month: string): string {
    const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return names[+month - 1];
  }

  private getMonthNumber(mon: string): string {
    const index = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(mon);
    return String(index + 1).padStart(2, '0');
  }

  blurEventcall() {
    const v = { target: { value: this.displayValue } };
    this.blurEvent.emit(v);
  }
}