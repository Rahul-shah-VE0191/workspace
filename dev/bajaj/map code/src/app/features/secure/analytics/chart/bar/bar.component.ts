import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-bar',
  templateUrl: './bar.component.html',
  styleUrl: './bar.component.css'
})
export class BarComponent implements OnInit{
  @Input() graphData: any;
     @Input() xAxisLabel: string = 'Country';
     @Input() yAxisLabel: string = 'Population';
     @Input() colorScheme :any= {
    domain: ['#5AA454', '#C7B42C', '#AAAAAA']
  };
   @Input() view: any = [ 280, 280];
 multi:any = [
  {
    "name": "Germany",
    "series": [
      {
        "name": "2010",
        "value": 7300000
      },
     
    ]
  },

  {
    "name": "USA",
    "series": [
      {
        "name": "2010",
        "value": 7870000
      },
     
    ]
  },

  {
    "name": "France",
    "series": [
    
      {  
        "name": "2010",
        "value": 5800000
      }
    ]
  }
];

ngOnInit(): void {
  debugger
  if(this.graphData){
    this.multi = this.graphData;
  }
}



  // options
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = false;
  showLegend: boolean = true;
  showXAxisLabel: boolean = true;
  showYAxisLabel: boolean = true;
  animations: boolean = true;


  constructor() {
    
  }

  onSelect(event:any) {
    console.log(event);
  }
}