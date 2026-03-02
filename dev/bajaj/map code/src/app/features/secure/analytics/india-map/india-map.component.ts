import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import * as L from 'leaflet';

interface PopulationData {
  Name: string;
  population: number;
}

interface ColorMapping {
  from: number;
  to: number;
  color: string;
  label: string;
}

@Component({
  selector: 'app-india-map',
  templateUrl: './india-map.component.html',
  styleUrls: ['./india-map.component.css']
})
export class IndiaMapComponent implements OnInit, AfterViewInit {
  // Leaflet map options
  public options: L.MapOptions = {
    zoom: 5,
    center: L.latLng(20.5937, 78.9629), // Center of India
    zoomControl: true,
    attributionControl: false,
    preferCanvas: true // Better performance
  };

  public map!: L.Map;
  private indiaGeoJson: any;
  private populationData: PopulationData[] = [];
  private geoJsonLayer!: L.GeoJSON;

  // Color mappings for population ranges (similar to Syncfusion)
  private colorMappings: ColorMapping[] = [
    { from: 0, to: 400000, color: '#9fdfdf', label: '<0.4M' },
    { from: 400000, to: 10000000, color: '#79d2d2', label: '0.4-10M' },
    { from: 10000000, to: 20000000, color: '#53C6C6', label: '10-20M' },
    { from: 20000000, to: 70000000, color: '#39acac', label: '20-70M' },
    { from: 70000000, to: 100000000, color: '#339999', label: '70-100M' },
    { from: 100000000, to: Infinity, color: '#2d8686', label: '>100M' }
  ];

  // Legend control
  public legendItems: ColorMapping[] = [];
  public showLegend: boolean = true; // Show legend by default

  // Hover state
  public hoveredStateName: string = '';
  public hoveredPopulation: number = 0;
  public showHoverInfo: boolean = false;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.legendItems = this.colorMappings;
    this.loadMapData();
  }

  ngAfterViewInit(): void {
    // Map initialization happens in onMapReady
  }

  /**
   * Event handler when Leaflet map is ready
   */
  public onMapReady(map: L.Map): void {
    this.map = map;
    console.log('Map is ready', map);

    // If data is already loaded, render the map
    if (this.indiaGeoJson && this.populationData.length > 0) {
      this.renderMap();
    }
  }

  /**
   * Load India GeoJSON and population data
   */
  private loadMapData(): void {
    forkJoin([
      this.http.get('assets/map-json/india.json'),
      this.http.get<PopulationData[]>('assets/map-json/india-population.json')
    ]).subscribe({
      next: ([indiaData, populationData]) => {
        this.indiaGeoJson = indiaData;
        this.populationData = populationData;

        console.log('Data loaded successfully');
        console.log('GeoJSON features:', this.indiaGeoJson?.features?.length);
        console.log('Population data:', this.populationData.length);

        if (this.map) {
          this.renderMap();
        }
      },
      error: (error) => {
        console.error('Error loading map data:', error);
      }
    });
  }

  /**
   * Render the GeoJSON layer on the map
   */
  private renderMap(): void {
    console.log('=== RENDER MAP CALLED ===');

    if (!this.indiaGeoJson || !this.map) {
      console.error('Cannot render map - missing data or map instance');
      return;
    }

    // Remove existing layer if any
    if (this.geoJsonLayer) {
      this.map.removeLayer(this.geoJsonLayer);
    }

    // Create GeoJSON layer
    this.geoJsonLayer = L.geoJSON(this.indiaGeoJson, {
      style: (feature) => this.getFeatureStyle(feature),
      onEachFeature: (feature, layer) => this.onEachFeature(feature, layer)
    });

    this.geoJsonLayer.addTo(this.map);

    // Fit map to GeoJSON bounds with padding
    setTimeout(() => {
      const bounds = this.geoJsonLayer.getBounds();
      this.map.fitBounds(bounds, { padding: [30, 30] });
    }, 100);

    console.log('=== RENDER MAP COMPLETE ===');
  }

  /**
   * Get style for each feature based on population
   */
  private getFeatureStyle(feature: any): L.PathOptions {
    const stateName = feature.properties.NAME_1 || feature.properties.name || feature.properties.NAME;
    const population = this.getPopulationForState(stateName);
    const color = this.getColorForPopulation(population);

    return {
      fillColor: color,
      weight: 1,
      opacity: 1,
      color: 'white',
      fillOpacity: 0.8
    };
  }

  /**
   * Get population data for a state
   */
  private getPopulationForState(stateName: string): number {
    if (!stateName) return 0;
    
    const stateData = this.populationData.find(item => 
      item.Name.toLowerCase().trim() === stateName.toLowerCase().trim()
    );
    return stateData ? stateData.population : 0;
  }

  /**
   * Get color based on population value
   */
  private getColorForPopulation(population: number): string {
    for (const mapping of this.colorMappings) {
      if (population >= mapping.from && population <= mapping.to) {
        return mapping.color;
      }
    }
    return '#cccccc'; // Default color
  }

  /**
   * Attach events and tooltip to each feature
   */
  private onEachFeature(feature: any, layer: L.Layer): void {
    const stateName = feature.properties.NAME_1 || feature.properties.name || feature.properties.NAME;
    const population = this.getPopulationForState(stateName);

    if (!stateName) {
      console.warn('Feature without name:', feature.properties);
      return;
    }

    // Bind tooltip
    if (layer instanceof L.Path) {
      const tooltipContent = this.getTooltipContent(stateName, population);
      layer.bindTooltip(tooltipContent, {
        sticky: true,
        className: 'map-tooltip',
        direction: 'auto',
        opacity: 0.95
      });

      // Add hover and click events
      layer.on({
        mouseover: (e) => this.onFeatureMouseOver(e, stateName, population),
        mouseout: (e) => this.onFeatureMouseOut(e),
        click: (e) => this.onFeatureClick(e, stateName, population)
      });
    }
  }

  /**
   * Generate tooltip content
   */
  private getTooltipContent(stateName: string, population: number): string {
    return `<div style="padding: 2px;">
      <strong style="color: #4fc3f7;">${stateName}</strong><br>
      <span style="font-size: 12px;">Population: ${this.formatPopulation(population)}</span>
    </div>`;
  }

  /**
   * Format population number with separators
   */
  private formatPopulation(population: number): string {
    if (population === 0) return 'N/A';
    return population.toLocaleString('en-IN');
  }

  /**
   * Mouse over event handler
   */
  private onFeatureMouseOver(e: L.LeafletMouseEvent, stateName: string, population: number): void {
    const layer = e.target;

    // Update hovered state
    this.hoveredStateName = stateName;
    this.hoveredPopulation = population;
    this.showHoverInfo = true;

    // Highlight the feature
    layer.setStyle({
      weight: 3,
      color: '#666',
      fillOpacity: 1
    });

    layer.bringToFront();

    // Trigger change detection
    this.cdr.detectChanges();
  }

  /**
   * Mouse out event handler
   */
  private onFeatureMouseOut(e: L.LeafletMouseEvent): void {
    const layer = e.target;
    this.geoJsonLayer.resetStyle(layer);

    // Clear hovered state
    this.hoveredStateName = '';
    this.hoveredPopulation = 0;
    this.showHoverInfo = false;

    // Trigger change detection
    this.cdr.detectChanges();
  }

  /**
   * Click event handler
   */
  private onFeatureClick(e: L.LeafletMouseEvent, stateName: string, population: number): void {
    console.log('State clicked:', {
      name: stateName,
      population: population
    });

    // Zoom to the clicked feature
    if (e.target.getBounds) {
      this.map.fitBounds(e.target.getBounds(), {
        padding: [50, 50],
        maxZoom: 7
      });
    }

    // Open popup
    const popupContent = `
      <div style="padding: 8px; min-width: 150px;">
        <h4 style="margin: 0 0 8px 0; color: #667eea; font-size: 16px;">${stateName}</h4>
        <p style="margin: 0; font-size: 13px;">
          <strong>Population:</strong><br>
          ${this.formatPopulation(population)}
        </p>
      </div>
    `;

    L.popup()
      .setLatLng(e.latlng)
      .setContent(popupContent)
      .openOn(this.map);
  }

  /**
   * Reset map view to initial bounds
   */
  public resetMap(): void {
    if (this.geoJsonLayer && this.map) {
      const bounds = this.geoJsonLayer.getBounds();
      this.map.fitBounds(bounds, { padding: [30, 30] });
    }
  }

  /**
   * Toggle legend visibility
   */
  public toggleLegend(): void {
    this.showLegend = !this.showLegend;
  }

  /**
   * Zoom in handler
   */
  public zoomIn(): void {
    if (this.map) {
      this.map.zoomIn();
    }
  }

  /**
   * Zoom out handler
   */
  public zoomOut(): void {
    if (this.map) {
      this.map.zoomOut();
    }
  }
}