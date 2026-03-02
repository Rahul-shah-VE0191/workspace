import { Component, OnInit, NgZone, input, Input } from '@angular/core';


@Component({
  selector: 'app-liner',
  templateUrl: './liner.component.html',
  styleUrl: './liner.component.css'
})
export class LinerComponent implements OnInit {
  @Input() savingDataTitle: string = 'Savings';

  @Input() savingPercentage: number = 23;
  @Input() multi: any = []
  graphData: any;
  view: any = [150, 150];

  // options
  legend: boolean = false;
  showLabels: boolean = false;
  animations: boolean = false;
  // xAxis: boolean = true;
  // yAxis: boolean = true;
  showYAxisLabel: boolean = false;
  showXAxisLabel: boolean = false;
  // xAxisLabel: string = 'Year';
  // yAxisLabel: string = 'Population';
  timeline: boolean = false;

  colorScheme: any = {
    domain: ['#5AA454', '#E44D25', '#CFC0BB', '#7aa3e5', '#a8385d', '#aae3f5']
  };

  constructor() {

  }

  ngOnInit(): void {
    console.log('multi in liner', this.multi);
     if(this.multi){      
    this.graphData = this.multi.graphData;
     }
  }

  onSelect(data: any): void {
    console.log('Item clicked', JSON.parse(JSON.stringify(data)));
  }

  onActivate(data: any): void {
    console.log('Activate', JSON.parse(JSON.stringify(data)));
  }

  onDeactivate(data: any): void {
    console.log('Deactivate', JSON.parse(JSON.stringify(data)));
  }
}