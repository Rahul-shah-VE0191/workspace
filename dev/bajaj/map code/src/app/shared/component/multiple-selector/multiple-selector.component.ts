import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-multiple-selector',
  templateUrl: './multiple-selector.component.html',
  styleUrl: './multiple-selector.component.css'
})
export class MultipleSelectorComponent {
@Input() options: { label: string; value: any }[] = [];
  @Input() placeholder = 'Select options';
  @Output() selectionChange = new EventEmitter<any[]>();

  isOpen = false;
  selectedValues: any[] = [];
  searchTerm = '';
  filteredOptions: { label: string; value: any }[] = [];

  ngOnInit() {
    this.filteredOptions = [...this.options];
  }

  toggleDropdown() {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.filterOptions();
    }
  }

  onCheckboxChange(option: any, event: any) {
    if (event.target.checked) {
    var createobjPED = {name: option.label, icdcode: option.value};
      this.selectedValues.push(createobjPED);
    } else {
      this.selectedValues = this.selectedValues.filter(v => v.icdcode !== createobjPED?.icdcode);
    }
    this.selectionChange.emit(this.selectedValues);
  }

  isChecked(value: any): boolean {
    return this.selectedValues.includes(value);
  }

  get selectedDisplayText(): string {
    const count = this.selectedValues.length;
    return count > 0 ? `${count} selected` : this.placeholder;
  }

  filterOptions() {
    const term = this.searchTerm.toLowerCase();
    this.filteredOptions = this.options.filter(opt =>
      opt.label.toLowerCase().includes(term)
    );
  }
}
