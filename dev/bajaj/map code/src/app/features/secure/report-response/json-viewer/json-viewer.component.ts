import { Component, Input, OnInit, ViewChild, ElementRef } from '@angular/core';

interface JsonNode {
  key: string;
  value: any;
  type: string;
  isExpanded: boolean;
  level: number;
  path: string;
  isHighlighted?: boolean;
  matchIndex?: number;
}

@Component({
  selector: 'app-json-viewer',
  templateUrl: './json-viewer.component.html',
  styleUrls: ['./json-viewer.component.css']
})
export class JsonViewerComponent implements OnInit {
  @Input() data: any;
  @Input() title: string = '';

  @ViewChild('jsonContainer') jsonContainer!: ElementRef<HTMLDivElement>;

  rawDataString: string = '';
  isPrettified: boolean = false;
  parsedData: any = null;

  searchQuery: string = '';
  nodes: JsonNode[] = [];
  matchedIndices: number[] = [];
  currentMatchIndex: number = -1;
  totalMatches: number = 0;

  showToast: boolean = false;
  toastMessage: string = '';
  private expandedPaths: Set<string> = new Set();

  ngOnInit() {
    if (this.data) {
      this.rawDataString = this.convertToString(this.data);
    }
  }

  convertToString(data: any): string {
    if (typeof data === 'string') {
      return data;
    } else if (typeof data === 'object') {
      return JSON.stringify(data, null, 2);
    }
    return String(data);
  }

  prettifyJson() {
    try {
      let jsonData: any;

      if (typeof this.data === 'string') {
        try {
          jsonData = JSON.parse(this.data);
        } catch (e) {
          jsonData = this.parseNonStandardFormat(this.data);
        }
      } else if (typeof this.data === 'object') {
        jsonData = this.data;
      } else {
        throw new Error('Invalid data format');
      }

      this.parsedData = jsonData;
      this.isPrettified = true;
      this.buildNodeTree();
      this.showToastMessage('JSON prettified successfully!');
    } catch (error) {
      console.error('Error prettifying JSON:', error);
      this.showToastMessage('Error: Unable to prettify data', true);
    }
  }

  parseNonStandardFormat(str: string): any {
    str = str.trim();
    if (str.startsWith('{') && str.endsWith('}')) {
      str = str.substring(1, str.length - 1);
    }
    const result: any = {};
    const regex = /(\w+)=([^,\[\]{}]+|\[[^\]]*\]|{[^}]*})/g;
    let match;

    while ((match = regex.exec(str)) !== null) {
      const key = match[1];
      let value: any = match[2].trim();

      if (value === 'null') value = null;
      else if (value === 'true') value = true;
      else if (value === 'false') value = false;
      else if (!isNaN(value) && value !== '') value = Number(value);
      else if (value.startsWith('[') && value.endsWith(']')) {
        value = value.substring(1, value.length - 1).split(',').map((v: any) => v.trim());
      }

      result[key] = value;
    }

    return Object.keys(result).length > 0 ? result : JSON?.parse(str);
  }

  copyToClipboard() {
    try {
      let textToCopy: string;

      if (this.isPrettified && this.parsedData) {
        textToCopy = JSON.stringify(this.parsedData, null, 2);
      } else {
        textToCopy = this.rawDataString;
      }

      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);

      this.showToastMessage('Copied to clipboard!');
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      this.showToastMessage('Error: Unable to copy', true);
    }
  }

  showToastMessage(message: string, isError: boolean = false) {
    this.toastMessage = message;
    this.showToast = true;

    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }

  buildNodeTree() {
    this.nodes = [];
    this.buildNodes(this.parsedData, '', 0, '');
  }

  buildNodes(data: any, parentKey: string = '', level: number = 0, path: string = '') {
    if (typeof data === 'object' && data !== null) {
      for (const key in data) {
        if (data.hasOwnProperty(key)) {
          const value = data[key];
          const currentPath = path ? `${path}.${key}` : key;
          const type = Array.isArray(value) ? 'array' : typeof value;

          const shouldExpand = this.expandedPaths.has(currentPath) || level < 1;

          const node: JsonNode = {
            key,
            value,
            type,
            isExpanded: shouldExpand,
            level,
            path: currentPath
          };

          this.nodes.push(node);

          if (node.isExpanded && typeof value === 'object' && value !== null) {
            this.buildNodes(value, key, level + 1, currentPath);
          }
        }
      }
    }
  }

  toggleNode(node: JsonNode) {
    node.isExpanded = !node.isExpanded;

    if (node.isExpanded) this.expandedPaths.add(node.path);
    else this.expandedPaths.delete(node.path);

    this.rebuildTree();
    if (this.searchQuery) this.performSearch();
  }

  rebuildTree() {
    this.nodes = [];
    this.buildNodes(this.parsedData, '', 0, '');
  }

  onSearch() {
    if (!this.searchQuery.trim()) {
      this.clearSearch();
      return;
    }
    this.performSearch();
  }

  performSearch() {
    const query = this.searchQuery.toLowerCase();
    this.matchedIndices = [];
    this.currentMatchIndex = -1;

    this.nodes.forEach((node, index) => {
      node.isHighlighted = false;
      node.matchIndex = undefined;

      const keyMatch = node.key.toLowerCase().includes(query);
      const valueMatch = node.value !== null &&
        node.value !== undefined &&
        typeof node.value !== 'object' &&
        String(node.value).toLowerCase().includes(query);

      if (keyMatch || valueMatch) {
        node.isHighlighted = true;
        node.matchIndex = this.matchedIndices.length;
        this.matchedIndices.push(index);
      }
    });

    this.totalMatches = this.matchedIndices.length;

    if (this.totalMatches > 0) {
      this.currentMatchIndex = 0;
      this.scrollToMatch(0);
    }
  }

  clearSearch() {
    this.searchQuery = '';
    this.matchedIndices = [];
    this.currentMatchIndex = -1;
    this.totalMatches = 0;

    this.nodes.forEach(node => {
      node.isHighlighted = false;
      node.matchIndex = undefined;
    });
  }

  previousMatch() {
    if (this.totalMatches === 0) return;
    this.currentMatchIndex = (this.currentMatchIndex - 1 + this.totalMatches) % this.totalMatches;
    this.scrollToMatch(this.currentMatchIndex);
  }

  nextMatch() {
    if (this.totalMatches === 0) return;
    this.currentMatchIndex = (this.currentMatchIndex + 1) % this.totalMatches;
    this.scrollToMatch(this.currentMatchIndex);
  }

  // ⭐ FIX HERE → Scroll only inside jsonContainer element
  scrollToMatch(matchIndex: number) {
    const nodeIndex = this.matchedIndices[matchIndex];
    const element = document.getElementById(`node-${nodeIndex}`);

    if (element && this.jsonContainer) {
      const container = this.jsonContainer.nativeElement;

      const elementTop = element.offsetTop;

      container.scrollTo({
        top: elementTop - 80, // adjust this padding
        behavior: 'smooth'
      });
    }
  }

  getValueDisplay(value: any, type: string): string {
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    if (type === 'object' || type === 'array') return '';
    if (type === 'string') return `"${value}"`;
    return String(value);
  }

  getObjectSize(value: any): string {
    if (Array.isArray(value)) return `[${value.length}]`;
    if (typeof value === 'object' && value !== null) {
      return `{${Object.keys(value).length}}`;
    }
    return '';
  }

  isCurrentMatch(node: JsonNode): boolean {
    return node.matchIndex === this.currentMatchIndex;
  }

  expandAll() {
    this.nodes.forEach(node => {
      if (node.type === 'object' || node.type === 'array') {
        this.expandedPaths.add(node.path);
      }
    });
    this.rebuildTree();
    if (this.searchQuery) this.performSearch();
  }

  collapseAll() {
    this.expandedPaths.clear();
    this.rebuildTree();
    if (this.searchQuery) this.performSearch();
  }
}
