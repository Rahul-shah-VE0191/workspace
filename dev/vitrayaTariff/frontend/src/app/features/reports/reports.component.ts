import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <div class="reports-container">
      <div class="reports-header">
        <h1>Reports & Analytics</h1>
        <p class="subtitle">Generate and view detailed reports</p>
      </div>

      <div class="reports-grid">
        <mat-card class="report-card">
          <mat-card-header>
            <mat-icon mat-card-avatar>bar_chart</mat-icon>
            <mat-card-title>Usage Reports</mat-card-title>
            <mat-card-subtitle>Monthly usage statistics</mat-card-subtitle>
          </mat-card-header>
          <mat-card-actions>
            <button mat-button>Generate</button>
          </mat-card-actions>
        </mat-card>

        <mat-card class="report-card">
          <mat-card-header>
            <mat-icon mat-card-avatar>pie_chart</mat-icon>
            <mat-card-title>Revenue Reports</mat-card-title>
            <mat-card-subtitle>Financial analytics</mat-card-subtitle>
          </mat-card-header>
          <mat-card-actions>
            <button mat-button>Generate</button>
          </mat-card-actions>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .reports-container { padding: 24px; }
    .reports-header h1 { color: #1976d2; margin: 0; }
    .reports-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; }
    .report-card { margin: 16px 0; }
  `]
})
export class ReportsComponent implements OnInit {
  constructor() { }
  ngOnInit(): void { }
}
