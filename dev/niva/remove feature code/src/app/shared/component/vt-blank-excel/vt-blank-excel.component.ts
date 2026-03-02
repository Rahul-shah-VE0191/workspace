
import { AfterViewInit, Component, HostListener } from '@angular/core';
import { Location } from '@angular/common';
declare const luckysheet: any;
@Component({
  selector: 'app-vt-blank-excel',
  templateUrl: './vt-blank-excel.component.html',
  styleUrl: './vt-blank-excel.component.css',
})


export class VtBlankExcelComponent implements AfterViewInit {

  constructor(private location: Location,) { }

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


  @HostListener('window:keydown', ['$event'])
  handleDown(event: KeyboardEvent) {
    event.preventDefault();
    if (event.key === 'Escape') {
      this.location.back();
    }

  }
}
