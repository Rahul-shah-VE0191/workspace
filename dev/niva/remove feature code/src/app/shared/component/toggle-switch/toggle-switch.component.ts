import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-toggle-switch',
  templateUrl: './toggle-switch.component.html',
  styleUrl: './toggle-switch.component.css'
})
export class ToggleSwitchComponent {
  @Input() toggleName: any;
  @Output() toggleClick = new EventEmitter<any>();
  isToggled:any;

  onToggle(event: Event) {   
    const checked = (event.target as HTMLInputElement).checked;
    this.isToggled = checked;  
    this.toggleClick.emit(checked)
  }
}
