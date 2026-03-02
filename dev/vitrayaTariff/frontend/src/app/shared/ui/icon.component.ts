import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <i [class]="getIconClasses()" [style.font-size.px]="size"></i>
  `,
  styles: [`
    .icon {
      display: inline-block;
      font-style: normal;
      font-weight: normal;
      line-height: 1;
      text-align: center;
      vertical-align: middle;
    }
    
    /* Basic icon styles using Unicode characters */
    .icon-menu::before { content: '☰'; }
    .icon-dashboard::before { content: '📊'; }
    .icon-receipt::before { content: '🧾'; }
    .icon-calculate::before { content: '🔢'; }
    .icon-analytics::before { content: '📈'; }
    .icon-person::before { content: '👤'; }
    .icon-settings::before { content: '⚙️'; }
    .icon-notification::before { content: '🔔'; }
    .icon-electric::before { content: '⚡'; }
    .icon-search::before { content: '🔍'; }
    .icon-add::before { content: '➕'; }
    .icon-edit::before { content: '✏️'; }
    .icon-delete::before { content: '🗑️'; }
    .icon-view::before { content: '👁️'; }
    .icon-download::before { content: '⬇️'; }
    .icon-share::before { content: '📤'; }
    .icon-facebook::before { content: 'f'; }
    .icon-twitter::before { content: 't'; }
    .icon-linkedin::before { content: 'in'; }
    .icon-email::before { content: '✉️'; }
    .icon-error::before { content: '❌'; }
    .icon-success::before { content: '✅'; }
    .icon-warning::before { content: '⚠️'; }
    .icon-info::before { content: 'ℹ️'; }
    .icon-close::before { content: '✖️'; }
    .icon-clear::before { content: '🧹'; }
    .icon-money::before { content: '💰'; }
    .icon-people::before { content: '👥'; }
    .icon-update::before { content: '🔄'; }
    .icon-help::before { content: '❓'; }
    .icon-home::before { content: '🏠'; }
    .icon-chart::before { content: '📊'; }
    .icon-pie-chart::before { content: '🥧'; }
    .icon-bar-chart::before { content: '📊'; }
    
    /* Size variations */
    .icon-small { font-size: 14px; }
    .icon-medium { font-size: 18px; }
    .icon-large { font-size: 24px; }
    .icon-xl { font-size: 32px; }
    
    /* Color variations */
    .icon-primary { color: #1976d2; }
    .icon-secondary { color: #666; }
    .icon-success { color: #4caf50; }
    .icon-danger { color: #f44336; }
    .icon-warning { color: #ff9800; }
  `]
})
export class IconComponent {
  @Input() name!: string;
  @Input() size: number = 18;
  @Input() color: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | '' = '';

  getIconClasses(): string {
    let classes = ['icon', `icon-${this.name}`];
    
    if (this.color) {
      classes.push(`icon-${this.color}`);
    }
    
    return classes.join(' ');
  }
}
