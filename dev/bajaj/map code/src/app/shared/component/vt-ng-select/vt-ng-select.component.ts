import { Component, ElementRef, EventEmitter, HostListener, Input, Output, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-vt-ng-select',
  templateUrl: './vt-ng-select.component.html',
  styleUrls: ['./vt-ng-select.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => VtNgSelectComponent),
      multi: true
    }
  ]
})
export class VtNgSelectComponent implements ControlValueAccessor {

  @Input() items: any[] = [];
  @Input() tabindex: number = 0;
  @Input() bindLabel: string | null = null;
  @Input() bindValue: string | null = null;

  @Input() placeholder = 'Select';
  @Input() searchable = true;
  @Input() clearable = true;
  @Input() disabled = false;

  @Output() valueChange = new EventEmitter<any>();
  @Input() value: any;

  searchTerm = '';
  dropdownOpen = false;

  onChange = (value: any) => { this.valueChange.emit(value); };
  onTouched = () => {};

  constructor(private eRef: ElementRef) {}

  // =====================================================
  // CONTROL VALUE ACCESSOR
  // =====================================================
  writeValue(value: any): void {
    this.value = value;
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  // =====================================================
  // HELPER: Extract label (auto-detect mode)
  // =====================================================
  getLabel(item: any): string {
    if (!item) return '';

    if (this.bindLabel) return item[this.bindLabel];

    // simple array mode (strings / numbers)
    return String(item);
  }

  // =====================================================
  // HELPER: Extract value (auto-detect mode)
  // =====================================================
  getValue(item: any): any {
    if (!item) return null;

    if (this.bindValue) return item[this.bindValue];

    // simple array mode
    return item;
  }

  // =====================================================
  // SELECTED LABEL (display inside box)
  // =====================================================
  get selectedLabel(): string {
    if (this.items?.length === 0) return this.placeholder;

    // find selected item
    const selected = this.items?.find(
      i => this.getValue(i) === this.value
    );

    return selected ? this.getLabel(selected) : this.placeholder;
  }

  // =====================================================
  // DROPDOWN TOGGLE
  // =====================================================
  toggleDropdown(): void {
    if (!this.disabled) {
      this.dropdownOpen = !this.dropdownOpen;
      this.onTouched();
    }
  }

  // =====================================================
  // SELECT ITEM
  // =====================================================
  selectItem(item: any): void {
    this.value = this.getValue(item);
    this.onChange(this.value);
    this.valueChange.emit(this.value);
    this.dropdownOpen = false;
  }

  // =====================================================
  // CLEAR
  // =====================================================
  clearSelection(): void {
    this.value = null;
    this.onChange(this.value);
  }

  // =====================================================
  // FILTERED LIST
  // =====================================================
  filteredItems() {
    if (!this.searchable || !this.searchTerm.trim()) {
      return this.items;
    }

    const term = this.searchTerm.toLowerCase();

    return this.items.filter(item => {
      const label = this.getLabel(item).toLowerCase();
      return label.includes(term);
    });
  }

  // =====================================================
  // CLOSE ON OUTSIDE CLICK
  // =====================================================
  @HostListener('document:click', ['$event'])
  clickOutside(event: Event) {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.dropdownOpen = false;
    }
  }
}