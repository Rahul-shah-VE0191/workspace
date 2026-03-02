import { Component, Input, Output, EventEmitter, ViewChild, OnInit, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HotTableModule, HotTableRegisterer } from '@handsontable/angular';
import Handsontable from 'handsontable';
import { registerAllModules } from 'handsontable/registry';
import { HyperFormula } from 'hyperformula';

registerAllModules();

@Component({
  selector: 'app-handsontable-base',
  standalone: true,
  imports: [CommonModule, HotTableModule],
  templateUrl: './handsontable-base.component.html',
  styleUrl: './handsontable-base.component.css'
})
export class HandsontableBaseComponent implements OnInit, OnDestroy {
  @Input() hotId: string = 'hot-instance';
  @Input() data: any[][] = [];
  @Input() columns: any[] = [];
  @Input() colHeaders: boolean | string[] = true;
  @Input() rowHeaders: boolean = true;
  @Input() width: string = '100%';
  @Input() height: string = '500px';
  @Input() minRows: number = 10;
  @Input() minCols: number = 10;
  @Input() contextMenu: boolean = true;
  @Input() formulas: boolean = false;
  @Input() readOnly: boolean = false;
  @Input() stretchH: string = 'all';

  @Output() dataChange = new EventEmitter<any[][]>();
  @Output() cellSelected = new EventEmitter<any>();
  @Output() cellEdited = new EventEmitter<any>();

  hotSettings!: Handsontable.GridSettings;
  private hotRegisterer = new HotTableRegisterer();
  private hyperformulaInstance?: HyperFormula;
  isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit() {
    if (this.isBrowser) {
      this.initializeSettings();
    }
  }

  initializeSettings() {
    if (this.formulas) {
      this.hyperformulaInstance = HyperFormula.buildEmpty({
        licenseKey: 'internal-use-in-handsontable'
      });
    }

    this.hotSettings = {
      data: this.data.length > 0 ? this.data : this.generateEmptyData(this.minRows, this.minCols),
      columns: this.columns,
      colHeaders: this.colHeaders,
      rowHeaders: this.rowHeaders,
      width: this.width,
      height: this.height,
      minRows: this.minRows,
      minCols: this.minCols,
      contextMenu: this.contextMenu,
      readOnly: this.readOnly,
      stretchH: this.stretchH as any,
      formulas: (this.formulas && this.hyperformulaInstance) ? {
        engine: this.hyperformulaInstance
      } : undefined,
      licenseKey: 'non-commercial-and-evaluation'
    };
  }

  generateEmptyData(rows: number, cols: number): any[][] {
    return Array(rows).fill(null).map(() => Array(cols).fill(''));
  }

  onAfterChange(changes: any) {
    debugger
    if (this.isBrowser && changes) {
      const instance = this.hotRegisterer.getInstance(this.hotId);
      if (instance) {
        this.dataChange.emit(instance.getData());
        this.cellEdited.emit(changes);
      }
    }
  }

  onAfterSelection(event:any) {
   if (this.isBrowser && event) {
    const { row, col, row2, col2 } = event;
     this.cellSelected.emit({ row, col, row2, col2 });
   }
  }

  getData(): any[][] {
    if (!this.isBrowser) return [];
    const instance = this.hotRegisterer.getInstance(this.hotId);
    return instance ? instance.getData() : [];
  }

  setDataAtCell(row: number, col: number, value: any) {
    if (!this.isBrowser) return;
    const instance = this.hotRegisterer.getInstance(this.hotId);
    if (instance) {
      instance.setDataAtCell(row, col, value);
    }
  }

  loadData(newData: any[][]) {
    if (!this.isBrowser) return;
    const instance = this.hotRegisterer.getInstance(this.hotId);
    if (instance) {
      instance.loadData(newData);
    }
  }

  ngOnDestroy() {
    if (this.isBrowser) {
      const instance = this.hotRegisterer.getInstance(this.hotId);
      if (instance) {
        instance.destroy();
      }
    }
  }
}