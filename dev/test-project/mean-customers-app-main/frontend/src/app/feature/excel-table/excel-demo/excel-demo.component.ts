import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HandsontableBaseComponent } from '../handsontable-base/handsontable-base.component';

@Component({
    selector: 'app-excel-demo',
    standalone: true,
    imports: [CommonModule, HandsontableBaseComponent],
    templateUrl: './excel-demo.component.html',
    styleUrl: './excel-demo.component.css'
})
export class ExcelDemoComponent {
    dataset: any[] = [
        { id: 1, name: 'John Doe', age: 28, address: '123 Main St' },
        { id: 2, name: 'Jane Smith', age: 34, address: '456 Oak Ave' },
        { id: 3, name: 'Sam Johnson', age: 22, address: '789 Pine Ln' },
        { id: 4, name: 'Alice Brown', age: 45, address: '321 Elm St' },
        { id: 5, name: 'Bob White', age: 30, address: '654 Maple Dr' }
    ];

    columns: any[] = [
        { data: 'id', title: 'ID', readOnly: true },
        { data: 'name', title: 'Name' },
        { data: 'age', title: 'Age', type: 'numeric' },
        { data: 'address', title: 'Address' }
    ];

    onDataChange(data: any) {
        console.log('Data changed:', data);
    }

    onCellEdited(changes: any) {
        console.log('Cell edited:', changes);
    }
}
