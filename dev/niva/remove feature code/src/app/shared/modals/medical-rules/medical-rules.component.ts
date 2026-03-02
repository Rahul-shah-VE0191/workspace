import { Component, Input, OnInit } from '@angular/core';
import { MedicalService } from '../../../core/services/Medical/medical.service';


interface RuleGroup {
  title: string;
  items: any[];
  expanded?: boolean;
}
@Component({
  selector: 'app-medical-rules',
  templateUrl: './medical-rules.component.html',
  styleUrl: './medical-rules.component.css'
})
export class MedicalRulesComponent implements OnInit {
  @Input() jsonData: any;
  @Input() viewType: 'simple' | 'protocol' = 'protocol';
  @Input() type: 'Protocols' | 'Diagnosis Rule' | 'Procedure Rule' | 'Clinical Terms Rule' | 'Document Rule' = 'Protocols';

  ruleData:any[] = [];

  constructor(private ruleService: MedicalService) {}

  ngOnInit() {  
    if (this.jsonData) {
      if (this.type !== 'Diagnosis Rule' && this.type !== 'Document Rule' && this.type !== 'Clinical Terms Rule' && this.type !== 'Procedure Rule') {
      this.ruleData = this.ruleService.getRuleData(this.jsonData);
    }
    if (this.type === 'Diagnosis Rule') {
      this.ruleData = (this.ruleService.getRuleData(this.jsonData)).filter(rule => rule.title === 'Diagnosis Rule');
    }
    if (this.type === 'Document Rule') {
      this.ruleData = (this.ruleService.getRuleData(this.jsonData)).filter(rule => rule.title === 'Document Rule');
    }
    if (this.type === 'Clinical Terms Rule') {
      this.ruleData = (this.ruleService.getRuleData(this.jsonData)).filter(rule => rule.title === 'Clinical Terms Rule');
    }
    if (this.type === 'Procedure Rule') {
      this.ruleData = (this.ruleService.getRuleData(this.jsonData)).filter(rule => rule.title === 'Procedure Rule');
    }
    }
  }

  /**
   * Get border color based on condition result
   */
  getBorderColor(conditionResult: boolean | null): string {
    if (conditionResult === true) return '2px solid #4caf50';
    if (conditionResult === false) return '2px solid #f44336';
    return '2px solid #e0e0e0';
  }

  /**
   * Get background color for statement
   */
  getStatementBackground(conditionResult: boolean | null): string {
    if (conditionResult === true) return '#f1f8f4';
    if (conditionResult === false) return '#fff3f3';
    return '#ffffff';
  }

  /**
   * Get operator display text
   */
  getOperatorDisplay(operator?: string): string {
    if (!operator) return '';
    if (operator === 'OR') return 'OR';
    if (operator === 'AND') return 'AND';
    return operator;
  }

   toggleExpand(item: any): void {
    item.expanded = !item.expanded;
  }
}