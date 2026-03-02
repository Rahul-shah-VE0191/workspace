import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-calculation',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    FormsModule,
    ReactiveFormsModule
  ],
  template: `
    <div class="calculation-container">
      <div class="calculation-header">
        <h1>Tariff Calculator</h1>
        <p class="subtitle">Calculate electricity costs based on tariff plans</p>
      </div>

      <mat-card class="calculator-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>calculate</mat-icon>
            Calculate Your Bill
          </mat-card-title>
        </mat-card-header>
        
        <mat-card-content>
          <div class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Select Tariff Plan</mat-label>
              <mat-select [(value)]="selectedTariff">
                <mat-option value="residential">Residential Basic</mat-option>
                <mat-option value="commercial">Commercial Standard</mat-option>
                <mat-option value="industrial">Industrial Premium</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Units Consumed (kWh)</mat-label>
              <input matInput type="number" [(ngModel)]="unitsConsumed" placeholder="Enter units">
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Connection Type</mat-label>
              <mat-select [(value)]="connectionType">
                <mat-option value="single">Single Phase</mat-option>
                <mat-option value="three">Three Phase</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Billing Period</mat-label>
              <mat-select [(value)]="billingPeriod">
                <mat-option value="monthly">Monthly</mat-option>
                <mat-option value="bimonthly">Bi-Monthly</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <div class="calculation-actions">
            <button mat-raised-button color="primary" (click)="calculateBill()">
              <mat-icon>calculate</mat-icon>
              Calculate Bill
            </button>
            <button mat-button (click)="clearForm()">
              <mat-icon>clear</mat-icon>
              Clear
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <mat-card class="result-card" *ngIf="showResult">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>receipt</mat-icon>
            Calculation Result
          </mat-card-title>
        </mat-card-header>
        
        <mat-card-content>
          <div class="result-grid">
            <div class="result-item">
              <span class="label">Energy Charges:</span>
              <span class="value">₹{{energyCharges | number:'1.2-2'}}</span>
            </div>
            <div class="result-item">
              <span class="label">Fixed Charges:</span>
              <span class="value">₹{{fixedCharges | number:'1.2-2'}}</span>
            </div>
            <div class="result-item">
              <span class="label">Taxes & Surcharges:</span>
              <span class="value">₹{{taxes | number:'1.2-2'}}</span>
            </div>
            <div class="result-item total">
              <span class="label">Total Amount:</span>
              <span class="value">₹{{totalAmount | number:'1.2-2'}}</span>
            </div>
          </div>
          
          <div class="result-actions">
            <button mat-raised-button color="accent">
              <mat-icon>download</mat-icon>
              Download PDF
            </button>
            <button mat-button>
              <mat-icon>share</mat-icon>
              Share Result
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .calculation-container {
      padding: 24px;
      background-color: #fafafa;
      min-height: calc(100vh - 64px);
    }

    .calculation-header h1 {
      color: #1976d2;
      margin: 0;
      font-size: 2.5rem;
      font-weight: 300;
    }

    .subtitle {
      color: #666;
      margin: 8px 0 32px 0;
      font-size: 1.1rem;
    }

    .calculator-card, .result-card {
      margin-bottom: 24px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .calculation-actions, .result-actions {
      display: flex;
      gap: 16px;
      justify-content: center;
    }

    .result-grid {
      margin-bottom: 24px;
    }

    .result-item {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid #eee;
    }

    .result-item.total {
      border-bottom: 2px solid #1976d2;
      font-weight: bold;
      font-size: 1.1rem;
    }

    .result-item:last-child {
      border-bottom: none;
    }

    .label {
      color: #666;
    }

    .value {
      color: #1976d2;
      font-weight: 500;
    }

    @media (max-width: 768px) {
      .calculation-container {
        padding: 16px;
      }
      
      .form-grid {
        grid-template-columns: 1fr;
      }
      
      .calculation-actions, .result-actions {
        flex-direction: column;
      }
    }
  `]
})
export class CalculationComponent implements OnInit {
  selectedTariff: string = '';
  unitsConsumed: number = 0;
  connectionType: string = '';
  billingPeriod: string = 'monthly';
  
  showResult: boolean = false;
  energyCharges: number = 0;
  fixedCharges: number = 0;
  taxes: number = 0;
  totalAmount: number = 0;

  constructor() { }

  ngOnInit(): void {
    // Initialize component
  }

  calculateBill(): void {
    if (!this.selectedTariff || !this.unitsConsumed) {
      return;
    }

    // Sample calculation logic
    const rates: { [key: string]: number } = {
      'residential': 3.50,
      'commercial': 5.25,
      'industrial': 7.80
    };

    this.energyCharges = this.unitsConsumed * rates[this.selectedTariff];
    this.fixedCharges = this.connectionType === 'three' ? 200 : 100;
    this.taxes = (this.energyCharges + this.fixedCharges) * 0.18; // 18% tax
    this.totalAmount = this.energyCharges + this.fixedCharges + this.taxes;
    
    this.showResult = true;
  }

  clearForm(): void {
    this.selectedTariff = '';
    this.unitsConsumed = 0;
    this.connectionType = '';
    this.billingPeriod = 'monthly';
    this.showResult = false;
  }
}
