import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../shared/ui/card.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ButtonComponent } from '../../shared/ui/button.component';
import { TableComponent, TableColumn } from '../../shared/ui/table.component';
import { InputComponent } from '../../shared/ui/input.component';

export interface TariffPlan {
  id: number;
  name: string;
  type: string;
  baseRate: number;
  status: string;
  createdDate: Date;
  lastModified: Date;
}

@Component({
  selector: 'app-tariff-list',
  standalone: true,
  imports: [
    CommonModule,
    CardComponent,
    IconComponent,
    ButtonComponent,
    TableComponent,
    InputComponent
  ],
  template: `
    <div class="tariff-container">
      <div class="tariff-header">
        <h1>Tariff Management</h1>
        <p class="subtitle">Manage and configure tariff plans</p>
        
        <div class="actions-row">
          <app-input 
            label="Search tariffs..." 
            placeholder="Enter tariff name or type"
            (valueChange)="applyFilter($event)"
            class="search-field">
          </app-input>
          
          <app-button variant="primary">
            <app-icon name="add" [size]="16"></app-icon>
            New Tariff Plan
          </app-button>
        </div>
      </div>

      <app-card class="tariff-table-card">
        <app-table 
          [columns]="displayedColumns" 
          [data]="tariffPlans"
          [showPagination]="true"
          emptyMessage="No tariff plans found">
        </app-table>
      </app-card>
    </div>
  `,
  styles: [`
    .tariff-container {
      padding: 24px;
      background-color: #fafafa;
      min-height: calc(100vh - 64px);
    }

    .tariff-header {
      margin-bottom: 32px;
    }

    .tariff-header h1 {
      color: #1976d2;
      margin: 0;
      font-size: 2.5rem;
      font-weight: 300;
    }

    .subtitle {
      color: #666;
      margin: 8px 0 24px 0;
      font-size: 1.1rem;
    }

    .actions-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }

    .search-field {
      flex: 1;
      max-width: 400px;
    }

    .tariff-table-card {
      width: 100%;
    }

    .tariff-table {
      width: 100%;
    }

    .status-active {
      background-color: #4caf50 !important;
      color: white !important;
    }

    .status-inactive {
      background-color: #f44336 !important;
      color: white !important;
    }

    @media (max-width: 768px) {
      .actions-row {
        flex-direction: column;
        align-items: stretch;
      }
      
      .search-field {
        max-width: none;
      }
      
      .tariff-container {
        padding: 16px;
      }
    }
  `]
})
export class TariffListComponent implements OnInit {
  displayedColumns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'baseRate', label: 'Base Rate (₹/kWh)', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'createdDate', label: 'Created', sortable: true },
    { key: 'actions', label: 'Actions', sortable: false }
  ];
  
  tariffPlans: TariffPlan[] = [
    {
      id: 1,
      name: 'Residential Basic',
      type: 'Residential',
      baseRate: 3.50,
      status: 'Active',
      createdDate: new Date('2024-01-15'),
      lastModified: new Date('2024-03-10')
    },
    {
      id: 2,
      name: 'Commercial Standard',
      type: 'Commercial',
      baseRate: 5.25,
      status: 'Active',
      createdDate: new Date('2024-02-01'),
      lastModified: new Date('2024-03-05')
    },
    {
      id: 3,
      name: 'Industrial Premium',
      type: 'Industrial',
      baseRate: 7.80,
      status: 'Active',
      createdDate: new Date('2024-01-20'),
      lastModified: new Date('2024-02-28')
    },
    {
      id: 4,
      name: 'Residential Premium',
      type: 'Residential',
      baseRate: 4.20,
      status: 'Inactive',
      createdDate: new Date('2023-12-10'),
      lastModified: new Date('2024-01-15')
    }
  ];

  constructor() { }

  ngOnInit(): void {
    // Initialize component
  }

  applyFilter(filterValue: string): void {
    // Implement filtering logic here
    console.log('Filter applied:', filterValue);
  }

  editTariff(tariff: TariffPlan): void {
    console.log('Edit tariff:', tariff);
    // Implement edit functionality
  }

  viewTariff(tariff: TariffPlan): void {
    console.log('View tariff:', tariff);
    // Implement view functionality
  }

  deleteTariff(tariff: TariffPlan): void {
    console.log('Delete tariff:', tariff);
    // Implement delete functionality
  }
}
