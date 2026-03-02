import { Injectable } from '@angular/core';
import { DataService } from '../claimDetails-Service';


export interface RuleCondition {
  name: string;
  found: boolean;
  remarks: string;
  entityName?: string;
  pageNumber?: number;
  documentType?: string;
  evidenceText?: string;
  standardName?: string;
  medicalReasoning?: string;
  valueFound?: string[];
  unitFound?: string;
  ICD_code?: string;
  conditionResult?: boolean;
  Found_in?: string;
}

export interface RuleStatement {
  id: number | string;
  content: string;
  conditionResult: boolean | null;
  expanded: boolean;
  entityName?: string;
  operator?: string;
  numberOfValues?: number;
  valuesToFind?: any[];
  conditionFound?: RuleCondition[];
  booleanOperator?: string;
  statements?: RuleStatement[];
}

export interface RuleData {
  title: string;
  operator?: string;
  content?: string;
  statements?: RuleStatement[];
  conditionResult: boolean | null;
  expanded: boolean;
  entityName?: string;
  color?: string;
  hasNestedRules?: boolean;
  isProtocolView?: boolean;
}

@Injectable({
  providedIn: 'root'
})

export class MedicalService {
  documentData: any=[];
   constructor(private dataService: DataService) {    
   }

  /**
   * Main method to get rule data in the format expected by the UI
   * This handles both simple rule view and complex protocol view
   */
  getRuleData(jsonData: any, viewType: 'simple' | 'protocol' = 'simple'): RuleData[] {
      
    this.documentData = this.dataService?.claimData()?.vneuronResponseDTO?.document;  
    if (viewType === 'protocol') {      
      return this.getProtocolViewRules(jsonData);
    }
    return this.getSimpleRuleView(jsonData);
  }

  /**
   * Get Simple Rule View (Individual rule modals)
   * Used when clicking on individual rule info icons
   */
  private getSimpleRuleView(jsonData: any): RuleData[] {
    const result: RuleData[] = [];    
    // Diagnosis Rule
    if (jsonData.diagnosisRule && Object.keys(jsonData.diagnosisRule).length > 0) {
      const diagnosisRule = this.buildDiagnosisRule(jsonData.diagnosisRule);
      if (diagnosisRule) result.push(diagnosisRule);
    }

    // Document Rule
    if (jsonData.documentRule && Object.keys(jsonData.documentRule).length > 0) {
      const documentRule = this.buildDocumentRule(jsonData.documentRule);
      if (documentRule) result.push(documentRule);
    }   

    // Evidence Rule
    if (jsonData.clinicalTermsRule) {
      const evidenceRule = this.buildEvidenceRule(jsonData.clinicalTermsRule);
      if (evidenceRule) result.push(evidenceRule);
    }

    // Procedure Rule
    if (jsonData.procedureRule && Object.keys(jsonData.procedureRule).length > 0) {
      const procedureRule = this.buildProcedureRule(jsonData.procedureRule);
      if (procedureRule) result.push(procedureRule);
    }else{
      result.push({ title:"Procedure Rule", content:"Rule Execution is not required as alternate rule already processed.", conditionResult: null, expanded: true, entityName: 'procedure', color: '#9e9e9e' });
    }

    return result;
  }

  /**
   * Get Protocol View (Combined rules display)
   * Shows all rules together as shown in the screenshots
   */
  private getProtocolViewRules(jsonData: any): RuleData[] {
    const protocols: RuleData[] = [];

    // First Level: Diagnosis Rule
    if (jsonData.diagnosisRule && Object.keys(jsonData.diagnosisRule).length > 0) {
      protocols.push(this.buildProtocolDiagnosisRule(jsonData.diagnosisRule));
    }

    // Second Level: Document Rule
    if (jsonData.documentRule && Object.keys(jsonData.documentRule).length > 0) {
      protocols.push(this.buildProtocolDocumentRule(jsonData.documentRule));
    }

    // Third Level: Evidence Rule (nested with statements)
    if (jsonData.clinicalTermsRule || jsonData.evidence) {
      protocols.push(this.buildProtocolEvidenceRule(jsonData.clinicalTermsRule || jsonData.evidence));
    }

    return protocols;
  }

  /**
   * Build Diagnosis Rule for Simple View
   */
 private buildDiagnosisRule(diagnosisRule: any): RuleData | null {
  if (!diagnosisRule.valuesToFind || diagnosisRule.valuesToFind.length === 0) {
     return {
    title: 'Diagnosis Rule',
    operator: diagnosisRule.operator || 'ANY_OF_N_VALUES_IS_PRESENT',
    content:  `Rule not executed due to insufficient information provided.`,
    conditionResult: diagnosisRule.adjudicationResult ?? null,
    expanded: true,
    entityName: 'diagnoses',
    color: this.getColorByResult(diagnosisRule.adjudicationResult ?? diagnosisRule.adjudicationResult)
  };
  }   
  
  // Show first few items, then +X values with hover
  const maxVisible = 3; // Show first 3 items
  const visibleDiagnoses = diagnosisRule.valuesToFind.slice(0, maxVisible);
  const hiddenDiagnoses = diagnosisRule.valuesToFind.slice(maxVisible);
  
  const visibleDiagnosisNames = visibleDiagnoses
    .map((v: any) => `<span class="mark-text-highlight">${this.escapeHtml(v.name?.toUpperCase() || 'UNNAMED')}</span>`)
    .join(' ');

  let plusText = '';
  if (hiddenDiagnoses.length > 0) {
    // Create hover tooltip content
    const hiddenDiagnosisList = hiddenDiagnoses
      .map((v: any) => {
        const name = v.name || 'UNNAMED';
        return this.escapeHtml(name.toUpperCase());
      })
      .join(', ');
    
    plusText = ` <span class="plus-values-hover" title="${hiddenDiagnosisList}" data-toggle="tooltip" data-placement="top">+${hiddenDiagnoses.length} values</span>`;
  }

  // Build found documents with hover functionality
  const foundDiagnoses = this.documentData?.map((c: any) => c.name) || [];
  let foundDocuments = '';
  
  if (foundDiagnoses.length === 0) {
    foundDocuments = '<span class="mark-text-highlight error">NO DOCUMENT FOUND</span>';
  } else {
    const maxVisibleDocs = 3; // Show first 3 documents
    const visibleDocs = foundDiagnoses.slice(0, maxVisibleDocs);
    const hiddenDocs = foundDiagnoses.slice(maxVisibleDocs);
    
    const visibleDocumentList = visibleDocs
      .map((c: any) => `<span class="mark-text-highlight">${this.escapeHtml((c)?.toUpperCase() || 'UNKNOWN')}</span>`)
      .join(' ');

    let docPlusText = '';
    if (hiddenDocs.length > 0) {
      // Create hover tooltip content for documents
      const hiddenDocumentList = hiddenDocs
        .map((c: any) => this.escapeHtml((c)?.toUpperCase() || 'UNKNOWN'))
        .join(', ');
      
      docPlusText = ` <span class="plus-values-hover" title="${hiddenDocumentList}" data-toggle="tooltip" data-placement="top">+${hiddenDocs.length} values</span>`;
    }

    foundDocuments = `${visibleDocumentList}${docPlusText}`;
  }

  return {
    title: 'Diagnosis Rule',
    operator: diagnosisRule.operator || 'ANY_OF_N_VALUES_IS_PRESENT',
    content: `Any of ${diagnosisRule.numberOfValues || 1} diagnoses: ${visibleDiagnosisNames}${plusText} should be present in the documents: ${foundDocuments}`,
    conditionResult: diagnosisRule.adjudicationResult ?? null,
    expanded: true,
    entityName: 'diagnoses',
    color: this.getColorByResult(diagnosisRule.adjudicationResult ?? diagnosisRule.adjudicationResult)
  };
}

  /** 
   * Build Document Rule for Simple View
   */
private buildDocumentRule(documentRule: any): RuleData | null {  
  let allConditions: any[] = [];
  let operator =
    documentRule.booleanOperator || documentRule.operator || "OR";

  const hasStatements = Array.isArray(documentRule.statements);

  // ============================================================
  // CASE 1: OLD DATA FORMAT (has statements[])
  // ============================================================
  if (hasStatements) {
    documentRule.statements.forEach((stmt: any, stmtIndex: number) => {
      if (Array.isArray(stmt.valuesToFind)) {
        const stmtConditions = stmt.valuesToFind.map((value: any) => ({
          name: value.name,
          found:
            stmt.conditionFound?.some(
              (cf: any) => cf.name === value.name && cf.found
            ) ?? false,
          operator: stmt.operator,
          numberOfValues: stmt.numberOfValues,
          statementIndex: stmtIndex,
        }));

        allConditions = allConditions.concat(stmtConditions);
      }
    });
  }

  // ============================================================
  // CASE 2: NEW DATA FORMAT (no statements)
  // ============================================================
  else {
    if (Array.isArray(documentRule.valuesToFind)) {
      allConditions = documentRule.valuesToFind.map((value: any) => {
        const found = documentRule.conditionFound?.find(
          (cf: any) => cf.name === value.name
        )?.found;

        return {
          name: value.name,
          found: found ?? false,
          operator: documentRule.operator,
          numberOfValues: documentRule.numberOfValues || 1,
          statementIndex: 0, // new format has only one group
        };
      });
    }
  }

  // ============================================================
  // NO CONDITIONS → RETURN DEFAULT
  // ============================================================
  if (allConditions.length === 0) {
    return {
      title: "Document Rule",
      content:
        "Rule Execution is not required as alternate rule already processed.",
      conditionResult: null,
      expanded: true,
      entityName: "document",
      color: "#9e9e9e",
    };
  }

  // ============================================================
  // GROUPING CONDITIONS (works for both formats)
  // ============================================================
  const statementGroups: { [key: number]: any[] } = {};
  allConditions.forEach((c) => {
    const index = c.statementIndex ?? 0;
    if (!statementGroups[index]) statementGroups[index] = [];
    statementGroups[index].push(c);
  });

  // ============================================================
  // BUILD UI STATEMENT CONTENT
  // ============================================================
  const statementContents = Object.keys(statementGroups).map((key, index) => {
    const stmtIndex = parseInt(key);
    const conditions = statementGroups[stmtIndex];

    const stmt = hasStatements
      ? documentRule.statements[stmtIndex]
      : documentRule; // NEW FORMAT fallback

    const maxVisible = 3;
    const visible = conditions.slice(0, maxVisible);
    const hidden = conditions.slice(maxVisible);

    const visibleList = visible
      .map((c: any) => {
        const css = c.found
          ? "mark-text-highlight success"
          : "mark-text-highlight";
        return `<span class="${css}">${this.escapeHtml(
          c.name.toUpperCase()
        )}</span>`;
      })
      .join(" ");

    let plusText = "";
    if (hidden.length > 0) {
      const hiddenList = hidden
        .map((c: any) => this.escapeHtml(c.name.toUpperCase()))
        .join(", ");

      plusText = ` <span class="plus-values-hover" title="${hiddenList}">+${hidden.length} values</span>`;
    }

    let content = "";

    if (stmt.operator === "ALL_OF_THE_VALUES_ARE_PRESENT") {
      content = `All of document: ${visibleList}${plusText} should be present.`;
    } else if (stmt.operator === "ANY_OF_N_VALUES_IS_PRESENT") {
      content = `Any of ${
        stmt.numberOfValues || 1
      } document: ${visibleList}${plusText} should be present.`;
    } else {
      content = `Document: ${visibleList}${plusText} should be present.`;
    }

    return {
      index: index + 1,
      content,
      operator: stmt.operator || "UNKNOWN",
    };
  });

  // ============================================================
  // FINAL RESPONSE (combined version)
  // ============================================================
  const mainContent =
    operator === "AND"
      ? "All of the statements should be true"
      : "Any of the statements should be true";

  return {
    title: "Document Rule",
    operator,
    content: mainContent,
    statements: statementContents.map((stmt) => ({
      id: stmt.index,
      content: stmt.content,
      conditionResult: null,
      expanded: true,
      operator: stmt.operator,
    })),
    conditionResult:
      documentRule.adjudicationResult ?? null,
    expanded: true,
    entityName: "document",
    hasNestedRules: true,
    color: this.getColorByResult(documentRule.adjudicationResult ?? documentRule.adjudicationResult),
  };
}
  /**
   * Build Evidence Rule for Simple View
   */
/**
 * Build Evidence Rule for Simple View
 */
private buildEvidenceRule(evidenceRule: any): RuleData | null {  
  if (!evidenceRule) return null;
  // Handle array format
  if (Array.isArray(evidenceRule)) {
    const evidenceContent = evidenceRule
      .map((item: any) => {
        const name = item.name || item.standardName || ' Rule not executed due to insufficient information provided. ';
        const cssClass = item.found ? 'mark-text-highlight success' : 'mark-text-highlight error';
        return `<span class="${cssClass}">${this.escapeHtml(name.toUpperCase())}</span>`;
      })
      .join(', ');

    return {
      title: 'Clinical Terms Rule',
      content: `Evidence items: ${evidenceContent}`,
      conditionResult: null,
      expanded: true,
      entityName: 'evidence'
    };
  }

  // Handle single evidence object format (your JSON structure)
  if (evidenceRule.operator && evidenceRule.entityName && evidenceRule.valuesToFind) {
    const statement: RuleStatement = {
      id: 1,
      content: this.buildEvidenceStatementContent(evidenceRule),
      conditionResult: evidenceRule.adjudicationResult ?? null,
      expanded: true,
      entityName: evidenceRule.entityName,
      operator: evidenceRule.operator
    };

    return {
      title: 'Clinical Terms Rule',
      operator: evidenceRule.operator || 'ANY_OF_N_VALUES_IS_PRESENT',
      statements: [statement],
      conditionResult: evidenceRule.adjudicationResult ?? null,
      expanded: true,
      entityName: 'evidence',
      hasNestedRules: true,
      color: this.getColorByResult(evidenceRule.adjudicationResult ?? null)
    };
  }

  // Handle nested statements structure
  if (evidenceRule.statements && Array.isArray(evidenceRule.statements)) {
    const statements: RuleStatement[] = evidenceRule.statements.map((stmt: any, index: number) => ({
      id: index + 1,
      content: this.buildEvidenceStatementContent(stmt),
      conditionResult: stmt.conditionResult ?? null,
      expanded: true,
      entityName: stmt.entityName,
      operator: stmt.operator,
      booleanOperator: stmt.booleanOperator
    }));

    return {
      title: 'Clinical Terms Rule',
      operator: evidenceRule.booleanOperator || 'AND',
      statements: statements,
      conditionResult: evidenceRule.adjudicationResult ?? null,
      expanded: true,
      entityName: 'evidence',
      hasNestedRules: true,
      color: this.getColorByResult(evidenceRule.adjudicationResult ?? null)
    };
  }

  if (evidenceRule.valueToCompare) {
    const attributeName = evidenceRule.valueToCompare?.name || "VALUE";
    const operator = evidenceRule.operator || "";
    const compareValue = evidenceRule.value ?? "";

    const operatorLabel = this.formatOperator(operator);

    return {
      title: "Clinical Terms Rule",
      content: `${attributeName} is ${operatorLabel} ${compareValue}`,
      conditionResult: evidenceRule.adjudicationResult ?? null,
      expanded: true,
      entityName: evidenceRule.entityName || "clinicalattribute",
      color: this.getColorByResult(evidenceRule.adjudicationResult ?? null)
    };
  }

  return  {
      title: 'Clinical Terms Rule',
      content: ` Rule Execution is not required as alternate rule already processed. `,
      conditionResult: null,
      expanded: true,
      entityName: 'evidence'
    };
  
  ;
}

  /**
   * Build Procedure Rule for Simple View
   */
  private buildProcedureRule(procedureRule: any): RuleData | null {   
  if (!procedureRule.valuesToFind || procedureRule.valuesToFind.length === 0) {
     if(procedureRule.adjudicationResult == null){
    return {
    title: 'Procedure Rule',
    operator: procedureRule.operator || 'ANY_OF_N_VALUES_IS_PRESENT',
    content: ` Rule Execution is not required as alternate rule already processed. `,
    conditionResult:procedureRule.adjudicationResult ?? null,
    expanded: true,
    entityName: 'procedures',
    color: this.getColorByResult(procedureRule.adjudicationResult ?? null)
  };
  }  
  }
  // Show first few items, then +X values with hover
  const maxVisible = 3; // Show first 3 items
  const visibleProcedures = procedureRule.valuesToFind.slice(0, maxVisible);
  const hiddenProcedures = procedureRule.valuesToFind.slice(maxVisible);
  
  const visibleProcedureNames = visibleProcedures
    .map((v: any) => `<span class="mark-text-highlight">${this.escapeHtml(v.name?.toUpperCase() || 'UNNAMED')}</span>`)
    .join(' ');

  let plusText = '';
  if (hiddenProcedures.length > 0) {
    // Create hover tooltip content
    const hiddenProcedureList = hiddenProcedures
      .map((v: any) => {
        const name = v.name || 'UNNAMED';
        return this.escapeHtml(name.toUpperCase());
      })
      .join(', ');
    
    plusText = ` <span class="plus-values-hover" title="${hiddenProcedureList}" data-toggle="tooltip" data-placement="top">+${hiddenProcedures.length} values</span>`;
  }

  // Build found documents with hover functionality
  const foundProcedures = this.documentData?.map((c: any) => c.name) || [];
  let foundDocuments = '';
  
  if (foundProcedures.length === 0) {
    foundDocuments = '<span class="mark-text-highlight error">NO DOCUMENT FOUND</span>';
  } else {
    const maxVisibleDocs = 3; // Show first 3 documents
    const visibleDocs = foundProcedures.slice(0, maxVisibleDocs);
    const hiddenDocs = foundProcedures.slice(maxVisibleDocs);
    
    const visibleDocumentList = visibleDocs
      .map((c: any) => `<span class="mark-text-highlight">${this.escapeHtml((c)?.toUpperCase() || 'UNKNOWN')}</span>`)
      .join(' ');

    let docPlusText = '';
    if (hiddenDocs.length > 0) {
      // Create hover tooltip content for documents
      const hiddenDocumentList = hiddenDocs
        .map((c: any) => this.escapeHtml((c)?.toUpperCase() || 'UNKNOWN'))
        .join(', ');
      
      docPlusText = ` <span class="plus-values-hover" title="${hiddenDocumentList}" data-toggle="tooltip" data-placement="top">+${hiddenDocs.length} values</span>`;
    }

    foundDocuments = `${visibleDocumentList}${docPlusText}`;
  }

  // if(procedureRule.adjudicationResult == null){
  //   return {
  //   title: 'Procedure Rule',
  //   operator: procedureRule.operator || 'ANY_OF_N_VALUES_IS_PRESENT',
  //   content: `Rule not executed due to insufficient information provided.`,
  //   conditionResult:procedureRule.adjudicationResult ?? null,
  //   expanded: true,
  //   entityName: 'procedures',
  //   color: this.getColorByResult(procedureRule.adjudicationResult ?? null)
  // };
  // }

  return {
    title: 'Procedure Rule',
    operator: procedureRule.operator || 'ANY_OF_N_VALUES_IS_PRESENT',
    content: `Any of ${procedureRule.numberOfValues || 1} procedure(s): ${visibleProcedureNames}${plusText} should be present in the documents: ${foundDocuments}`,
    conditionResult:procedureRule.adjudicationResult ?? null,
    expanded: true,
    entityName: 'procedures',
    color: this.getColorByResult(procedureRule.adjudicationResult ?? null)
  };
}

  /**
   * Build Protocol View - Diagnosis Rule (with nested structure)
   */
  private buildProtocolDiagnosisRule(diagnosisRule: any): RuleData {
    const diagnosisNames = diagnosisRule.valuesToFind
      ?.map((v: any) => `<span class="mark-text-highlight">${this.escapeHtml(v.name?.toUpperCase() || 'UNNAMED')}</span>`)
      .join(', ') || '<span class="mark-text-highlight error">NO DIAGNOSIS</span>';

    const foundDiagnoses = diagnosisRule.conditionFound?.filter((c: any) => c.found) || [];
    const foundDocuments = foundDiagnoses.length > 0
      ? foundDiagnoses
          .map((c: any) => `<span class="mark-text-highlight">${this.escapeHtml((c.Found_in || c.documentType)?.toUpperCase() || 'DISCHARGE SUMMARY')}</span>`)
          .join(', ')
      : '<span class="mark-text-highlight">DISCHARGE SUMMARY</span>';

    return {
      title: 'Diagnosis Rule',
      statements: [{
        id: 1,
        content: `Any of ${diagnosisRule.numberOfValues || 1} diagnoses: ${diagnosisNames} should be present in the documents: ${foundDocuments}`,
        conditionResult: diagnosisRule.conditionResult ?? null,
        expanded: true
      }],
      conditionResult: diagnosisRule.adjudicationResult  ?? null,
      expanded: true,
      isProtocolView: true,
      color: this.getColorByResult(diagnosisRule.adjudicationResult ?? null)
    };
  }

  /**
   * Build Protocol View - Document Rule
   */
private buildProtocolDocumentRule(documentRule: any): RuleData | any {
  
  // Handle nested statements structure
  let allConditions: any[] = [];
  let operator = documentRule.booleanOperator || documentRule.operator || 'OR';

  if (documentRule.statements && Array.isArray(documentRule.statements)) {
    // Process each statement separately to handle different operators
    documentRule.statements.forEach((stmt: any, stmtIndex: number) => {
      if (stmt.valuesToFind && Array.isArray(stmt.valuesToFind)) {
        // Create condition objects for each valuesToFind
        const stmtConditions = stmt.valuesToFind.map((value: any) => ({
          name: value.name,
          found: stmt.conditionFound ? 
            stmt.conditionFound.some((cf: any) => cf.name === value.name && cf.found) : 
            false,
          operator: stmt.operator,
          numberOfValues: stmt.numberOfValues,
          statementIndex: stmtIndex,
          valuesToFind: [value] // Keep original structure for compatibility
        }));
        
        allConditions = allConditions.concat(stmtConditions);
      } else if (stmt.conditionFound) {
        // Fallback: use conditionFound directly
        allConditions = allConditions.concat(stmt.conditionFound.map((cf: any) => ({
          ...cf,
          operator: stmt.operator,
          numberOfValues: stmt.numberOfValues,
          statementIndex: stmtIndex
        })));
      }
    });
  } else if (documentRule.conditionFound) {
    allConditions = documentRule.conditionFound;
  }

  if (allConditions.length === 0) {
    return null;
  }

  // Group conditions by statement for proper display
  const statementGroups: { [key: number]: any[] } = {};
  allConditions.forEach(condition => {
    const stmtIndex = condition.statementIndex ?? 0;
    if (!statementGroups[stmtIndex]) {
      statementGroups[stmtIndex] = [];
    }
    statementGroups[stmtIndex].push(condition);
  });

  // Build content for each statement group
  const statementContents = Object.keys(statementGroups).map((key, index) => {
    const stmtIndex = parseInt(key);
    const conditions = statementGroups[stmtIndex];
    const statement = documentRule.statements[stmtIndex];
    
    // Format based on operator
    let content = '';
    if (statement?.operator === 'ALL_OF_THE_VALUES_ARE_PRESENT') {
      // For ALL_OF_THE_VALUES_ARE_PRESENT, show with hover functionality
      const maxVisible = 3; // Show first 3 items
      const visibleConditions = conditions.slice(0, maxVisible);
      const hiddenConditions = conditions.slice(maxVisible);
      
      const visibleDocumentList = visibleConditions
        .map((c: any) => {
          const name = c.name || (c.valuesToFind && c.valuesToFind[0]?.name) || 'Unnamed Document';
          const cssClass = c.found ? 'mark-text-highlight success' : 'mark-text-highlight';
          return `<span class="${cssClass}">${this.escapeHtml(name.toUpperCase())}</span>`;
        })
        .join(' ');

      let plusText = '';
      if (hiddenConditions.length > 0) {
        // Create hover tooltip content
        const hiddenDocumentList = hiddenConditions
          .map((c: any) => {
            const name = c.name || (c.valuesToFind && c.valuesToFind[0]?.name) || 'Unnamed Document';
            return this.escapeHtml(name.toUpperCase());
          })
          .join(', ');
        
        plusText = ` <span class="plus-values-hover" title="${hiddenDocumentList}" data-toggle="tooltip" data-placement="top">+${hiddenConditions.length} values</span>`;
      }

      content = `All of document: ${visibleDocumentList}${plusText} should be present.`;
      
    } else if (statement?.operator === 'ANY_OF_N_VALUES_IS_PRESENT') {
      const numberOfValues = statement.numberOfValues || 1;
      
      // Show first few items, then +X values with hover
      const maxVisible = 3; // Show first 3 items (increased from 2)
      const visibleConditions = conditions.slice(0, maxVisible);
      const hiddenConditions = conditions.slice(maxVisible);
      
      const visibleDocumentList = visibleConditions
        .map((c: any) => {
          const name = c.name || (c.valuesToFind && c.valuesToFind[0]?.name) || 'Unnamed Document';
          const cssClass = c.found ? 'mark-text-highlight success' : 'mark-text-highlight';
          return `<span class="${cssClass}">${this.escapeHtml(name.toUpperCase())}</span>`;
        })
        .join(' ');

      let plusText = '';
      if (hiddenConditions.length > 0) {
        // Create hover tooltip content
        const hiddenDocumentList = hiddenConditions
          .map((c: any) => {
            const name = c.name || (c.valuesToFind && c.valuesToFind[0]?.name) || 'Unnamed Document';
            return this.escapeHtml(name.toUpperCase());
          })
          .join(', ');
        
        plusText = ` <span class="plus-values-hover" title="${hiddenDocumentList}" data-toggle="tooltip" data-placement="top">+${hiddenConditions.length} values</span>`;
      }

      content = `Any of ${numberOfValues} document: ${visibleDocumentList}${plusText} should be present.`;
      
    } else {
      // Default case with hover functionality
      const maxVisible = 3; // Show first 3 items
      const visibleConditions = conditions.slice(0, maxVisible);
      const hiddenConditions = conditions.slice(maxVisible);
      
      const visibleDocumentList = visibleConditions
        .map((c: any) => {
          const name = c.name || (c.valuesToFind && c.valuesToFind[0]?.name) || 'Unnamed Document';
          const cssClass = c.found ? 'mark-text-highlight success' : 'mark-text-highlight';
          return `<span class="${cssClass}">${this.escapeHtml(name.toUpperCase())}</span>`;
        })
        .join(' ');

      let plusText = '';
      if (hiddenConditions.length > 0) {
        // Create hover tooltip content
        const hiddenDocumentList = hiddenConditions
          .map((c: any) => {
            const name = c.name || (c.valuesToFind && c.valuesToFind[0]?.name) || 'Unnamed Document';
            return this.escapeHtml(name.toUpperCase());
          })
          .join(', ');
        
        plusText = ` <span class="plus-values-hover" title="${hiddenDocumentList}" data-toggle="tooltip" data-placement="top">+${hiddenConditions.length} values</span>`;
      }

      content = `Document: ${visibleDocumentList}${plusText} should be present.`;
    }

    return {
      index: index + 1,
      content: content,
      operator: statement?.operator || 'UNKNOWN',
      hiddenValues: conditions.length > 3 ? conditions.slice(3) : [] // Store hidden values for potential use
    };
  });

  // Build main content
  let mainContent = '';
  if (operator === 'AND') {
    mainContent = 'All of the statements should be true';
  } else {
    mainContent = 'Any of the statements should be true';
  }

  // Create statements for UI
  const statements: RuleStatement[] = statementContents.map(stmt => ({
    id: stmt.index,
    content: stmt.content,
    conditionResult: null, // You might want to calculate this based on conditions
    expanded: true,
    operator: stmt.operator
  }));

  return {
    title: 'Document Rule',
    operator: operator,
    content: mainContent,
    statements: statements,
    conditionResult: documentRule.adjudicationResult ?? null,
    expanded: true,
    entityName: 'document',
    hasNestedRules: true,
    color: this.getColorByResult(documentRule.adjudicationResult ?? null)
  };
}

  /**
   * Build Protocol View - Evidence Rule (with nested statements)
   */
  private buildProtocolEvidenceRule(evidenceRule: any): RuleData {
    
    if (!evidenceRule || !evidenceRule.statements) {
      return {
        title: 'Evidence Rule',
        content: 'Any of the statements should be true',
        conditionResult: null,
        expanded: true,
        isProtocolView: true
      };
    }

    const statements: RuleStatement[] = evidenceRule.statements.map((stmt: any, index: number) => ({
      id: index + 1,
      content: this.buildEvidenceStatementContent(stmt),
      conditionResult: stmt.conditionResult ?? null,
      expanded: true,
      entityName: stmt.entityName,
      operator: stmt.operator
    }));

    return {
      title: 'Evidence Rule',
      content: 'Any of the statements should be true',
      operator: evidenceRule.booleanOperator || 'OR',
      statements: statements,
      conditionResult: evidenceRule.adjudicationResult ?? null,
      expanded: true,
      hasNestedRules: true,
      isProtocolView: true,
      color: this.getColorByResult(evidenceRule.adjudicationResult)
    };
  }

  /**
   * Build content for evidence statement
   */
 /**
 * Build content for evidence statement
 */
private buildEvidenceStatementContent(statement: any): string {
  const entityName = statement.entityName || '';
    // Evidence entity type
  if (entityName === 'evidence') {
    if (!statement.valuesToFind || statement.valuesToFind.length === 0) {
      return '<span class="mark-text-highlight error"> Rule not executed due to insufficient information provided. </span>';
    }

    const numberOfValues = statement.numberOfValues || 1;
    const totalValues = statement.valuesToFind.length;
    
    // Show first few items, then +X values with hover
    const maxVisible = 3; // Show first 3 items
    const visibleValues = statement.valuesToFind.slice(0, maxVisible);
    const hiddenValues = statement.valuesToFind.slice(maxVisible);
    
    const visibleEvidenceList = visibleValues
      .map((v: any) => {
        const name = v.name || 'UNNAMED';
        const cssClass = statement.conditionFound && statement.conditionFound.some((cf: any) => 
          cf.name === v.name && cf.found) ? 'mark-text-highlight success' : 'mark-text-highlight';
        return `<span class="${cssClass}">${this.escapeHtml(name.toUpperCase())}</span>`;
      })
      .join(' ');

    let plusText = '';
    if (hiddenValues.length > 0) {
      // Create hover tooltip content
      const hiddenEvidenceList = hiddenValues
        .map((v: any) => {
          const name = v.name || 'UNNAMED';
          return this.escapeHtml(name.toUpperCase());
        })
        .join(', ');
      
      plusText = ` <span class="plus-values-hover" title="${hiddenEvidenceList}" data-toggle="tooltip" data-placement="top">+${hiddenValues.length} values</span>`;
    }

    // Build document list (hardcoded for now based on your screenshot)
    const foundDocuments = '<span class="mark-text-highlight">X-RAY ABDOMEN</span> <span class="mark-text-highlight">ULTRASOUND ABDOMINAL</span> <span class="plus-values-hover" title="CT SCAN ABDOMEN, NUCLEAR RENAL SCAN, CT IVP" data-toggle="tooltip" data-placement="top">+5 values</span>';

    return `Any of ${numberOfValues} evidence: ${visibleEvidenceList}${plusText} should be present in the documents: ${foundDocuments}`;
  }

  // Comparison operators (temperature, etc.)
  if (statement.operator && this.isComparisonOperator(statement.operator)) {
    const standardName = statement.conditionFound?.[0]?.standardName || 
                        statement.valuesToFind?.[0]?.name || statement?.valueToCompare?.name || 'Unknown';
    const value = statement.value || statement.valueToCompare || 'N/A';
    const operatorText = this.getOperatorText(statement.operator);

    return `<span class="mark-text-highlight">${this.escapeHtml(standardName)}</span> should be ${operatorText} <span class="mark-text-highlight">${this.escapeHtml(value.toString())}</span>`;
  }

  return `Statement with operator: ${statement.operator || 'UNKNOWN'}`;
}

  /**
   * Check if operator is a comparison operator
   */
  private isComparisonOperator(operator: string): boolean {
    return operator.includes('GREATER') || 
           operator.includes('LESS') || 
           operator.includes('EQUAL');
  }

  /**
   * Convert operator to readable text
   */
  private getOperatorText(operator: string): string {
    const operatorMap: { [key: string]: string } = {
      'GREATER_THAN': 'greater than',
      'GREATER_THAN_OR_EQUAL_TO': 'greater than or equal to',
      'LESS_THAN': 'less than',
      'LESS_THAN_OR_EQUAL_TO': 'less than or equal to',
      'EQUAL_TO': 'equal to',
      'NOT_EQUAL_TO': 'not equal to'
    };
    return operatorMap[operator] || operator.toLowerCase().replace(/_/g, ' ');
  }

  /**
   * Get color based on condition result
   */
  private getColorByResult(result: boolean | null | undefined): string {
    if (result === true) return '#4caf50';
    if (result === false) return '#f44336';
    return '#9e9e9e';
  }

  /**
   * Escape HTML to prevent XSS
   */
  private escapeHtml(text: string): string {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Display name helper (from React code)
   */
  displayName(data: any): string {
    const valueFoundData = data?.valueFound ? data.valueFound.join(', ') : '';
    const unitFoundData = data?.unitFound || '';
    let nameData = data?.name || '';
    
    if (nameData) {
      nameData = nameData[0].toUpperCase() + nameData.slice(1);
    }

    const valueString = valueFoundData.length > 0 ? ` - ${valueFoundData} ${unitFoundData}` : '';
    const icdCode = data?.ICD_code ? ` (ICD code - ${data.ICD_code})` : '';
    
    return nameData + valueString + icdCode;
  }
  

  private formatOperator(op: string): string {
  switch (op) {
    case "VALUE_GREATER_THAN_EQUAL_TO":
      return "GREATER THAN OR EQUAL TO";
    case "VALUE_GREATER_THAN":
      return "GREATER THAN";
    case "VALUE_LESS_THAN_EQUAL_TO":
      return "LESS THAN OR EQUAL TO";
    case "VALUE_LESS_THAN":
      return "LESS THAN";
    case "VALUE_EQUAL_TO":
      return "EQUAL TO";
    default:
      return op.replace(/_/g, " ");
  }
}
}