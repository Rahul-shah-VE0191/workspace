import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-help',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <div class="help-container">
      <h1>Help & Support</h1>
      <mat-card>
        <mat-card-content>
          <p>Documentation and support resources will be available here.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .help-container { padding: 24px; }
    .help-container h1 { color: #1976d2; margin: 0 0 24px 0; }
  `]
})
export class HelpComponent {}
