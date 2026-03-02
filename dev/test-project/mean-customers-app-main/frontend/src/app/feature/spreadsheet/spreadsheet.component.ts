import { CommonModule } from '@angular/common';
import { AfterViewInit, Component } from '@angular/core';
declare const luckysheet: any;
@Component({
  selector: 'app-spreadsheet',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './spreadsheet.component.html',
  styleUrl: './spreadsheet.component.css'
})
export class SpreadsheetComponent  implements AfterViewInit {

  ngAfterViewInit(): void {
    luckysheet.create({
      container: 'luckysheet',
      showinfobar: false,
      
      data: [
        {
          name: 'Sheet1',
          celldata: [
            
            { r: 2, c: 0, v: { f: '=SUM(A1:A2)' } }
          ]
        }
      ],
  
    });
  }
}