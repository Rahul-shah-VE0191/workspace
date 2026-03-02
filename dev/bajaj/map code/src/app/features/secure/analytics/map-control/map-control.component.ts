import { Component, ViewEncapsulation, Inject, OnInit } from '@angular/core';
import { MapsTheme, Maps, Marker, MapsTooltip, Legend, ILoadEventArgs, MapsModule, LegendService, MarkerService, MapsTooltipService } from '@syncfusion/ej2-angular-maps';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-map-control',
  templateUrl: './map-control.component.html',
  styleUrl: './map-control.component.css',
  encapsulation: ViewEncapsulation.None,
  providers: [LegendService, MarkerService, MapsTooltipService]
})
export class MapControlComponent implements OnInit {
  public layers: object[] = [];
  public zoomSettings: object = { enable: false };
  public legendSettings: object = { visible: true, mode: 'Interactive', position: 'Bottom', height: '10', width: '350', alignment: 'Center' };
  public titleSettings: object = {
    text: 'State wise India\'s population - 2025',
    titleStyle: { size: '16px' }
  };
  public height: string = '800px';
  public width: string = '100%';

  constructor(private http: HttpClient) { }

  ngOnInit() {
    forkJoin([
      this.http.get('assets/map-json/india.json'),
      this.http.get('assets/map-json/india-population.json')
    ]).subscribe(([indiaData, populationData]) => {
      this.layers = [
        {
          shapeData: indiaData,
          shapePropertyPath: 'NAME_1',
          shapeDataPath: 'Name',
          dataSource: populationData,
          tooltipSettings: {
            visible: true,
            valuePath: 'population',
            format: 'State: ${Name} <br> Population: ${population}'
          },
          shapeSettings: {
            border: {
              width: 0.2,
              color: 'white'
            },
            colorValuePath: 'population',
            colorMapping: [
              { from: 60000, to: 400000, color: '#9fdfdf', label: '<0.4M' },
              { from: 400000, to: 10000000, color: '#79d2d2', label: '0.4-10M' },
              { from: 10000000, to: 20000000, color: '#53C6C6', label: '10-20M' },
              { from: 20000000, to: 70000000, color: '#39acac', label: '20-70M' },
              { from: 70000000, to: 100000000, color: '#339999', label: '70-100M' },
              { from: 100000000, to: 200000000, color: '#2d8686', label: '>100M' }
            ]
          }
        }
      ];
    });
  }

  public load = (args: ILoadEventArgs) => {
    let theme: string = location.hash.split('/')[1];
    theme = theme ? theme : 'Material';
    if (args.maps) {
      args.maps.theme = <MapsTheme>(theme.charAt(0).toUpperCase() +
        theme.slice(1)).replace(/-dark/i, 'Dark').replace(/contrast/i, 'Contrast').replace(/-high/i, 'High').replace(/5.3/i, '5');
    }
  }
}