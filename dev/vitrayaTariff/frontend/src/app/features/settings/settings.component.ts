import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <div class="settings-container">
      <div class="settings-header">
        <h1>Settings</h1>
        <p class="subtitle">Configure system preferences</p>
      </div>

      <mat-card>
        <mat-card-header>
          <mat-icon mat-card-avatar>settings</mat-icon>
          <mat-card-title>Application Settings</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p>Theme: Light</p>
          <p>Language: English</p>
          <p>Notifications: Enabled</p>
        </mat-card-content>
        <mat-card-actions>
          <button mat-button>Save Changes</button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .settings-container { padding: 24px; }
    .settings-header h1 { color: #1976d2; margin: 0; }
  `]
})
export class SettingsComponent implements OnInit {
  constructor() { }
  ngOnInit(): void { }
}
