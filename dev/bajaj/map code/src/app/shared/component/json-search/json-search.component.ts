import { AfterViewInit, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-json-search',
  templateUrl: './json-search.component.html',
  styleUrl: './json-search.component.css'
})
export class JsonSearchComponent implements OnInit, AfterViewInit {
  searchText = '';
  highlightedJson!: SafeHtml |any;
  @Input() JsonData: any;
  @Input() title: string = 'JSON Data';
  modifyData: any;
  copied = false;
  @ViewChild('jsonContainer', { static: false }) jsonContainer!: ElementRef;

  private currentMatchIndex = 0;
  totalMatches = 0;
  private matchPositions: number[] = [];

  constructor(private sanitizer: DomSanitizer) {
    this.updateHighlightedJson();
  }

  ngOnInit() {
  }

  ngAfterViewInit(): void {
    this.modifyData = this.getJsonData(this.JsonData);
    this.updateHighlightedJson();
  }

  onSearchChange() {
    this.currentMatchIndex = 0;
    this.updateHighlightedJson();

    // Scroll to first match after a short delay to allow DOM update
    if (this.searchText && this.searchText.trim() !== '') {
      setTimeout(() => {
        this.scrollToCurrentMatch();
      }, 100);
    }
  }

  updateHighlightedJson(): void {
    // Convert object to formatted JSON string (like {{ someData | json }})
    const jsonString = JSON.stringify(this.modifyData, null, 2);

    // If no search text, return plain JSON
    if (!this.searchText || this.searchText.trim() === '') {
      this.highlightedJson = this.sanitizer.bypassSecurityTrustHtml(
        this.escapeHtml(jsonString)
      );
      this.totalMatches = 0;
      this.matchPositions = [];
      return;
    }

    // Escape search text for regex to handle special characters
    const escapedSearch = this.searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // Create regex for case-insensitive search
    const regex = new RegExp(escapedSearch, 'gi');

    // Find all match positions first
    const matches = [...jsonString.matchAll(regex)];
    this.totalMatches = matches.length;
    this.matchPositions = matches.map(match => match.index || 0);

    // Escape HTML first, then highlight matches
    const escapedJson = this.escapeHtml(jsonString);

    let highlighted = escapedJson;
    let matchCounter = 0;

    // Replace matches with highlighted spans that have unique IDs
    highlighted = highlighted.replace(
      new RegExp(escapedSearch, 'gi'),
      (match) => {
        const matchId = `match-${matchCounter}`;
        const isCurrentMatch = matchCounter === this.currentMatchIndex;
        matchCounter++;

        return `<mark id="${matchId}" class="${isCurrentMatch ? 'current-match' : 'search-match'}">${match}</mark>`;
      }
    );

    this.highlightedJson = this.sanitizer.bypassSecurityTrustHtml(highlighted);
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  getJsonData(data: any) {
    return JSON.parse(data);
  }

  // Navigate to next match
  nextMatch() {
    if (this.totalMatches === 0) return;

    this.currentMatchIndex = (this.currentMatchIndex + 1) % this.totalMatches;
    this.updateHighlightedJson();

    setTimeout(() => {
      this.scrollToCurrentMatch();
    }, 50);
  }

  // Navigate to previous match
  previousMatch() {
    if (this.totalMatches === 0) return;

    this.currentMatchIndex = this.currentMatchIndex === 0
      ? this.totalMatches - 1
      : this.currentMatchIndex - 1;
    this.updateHighlightedJson();

    setTimeout(() => {
      this.scrollToCurrentMatch();
    }, 50);
  }

  // Scroll to the current match
  private scrollToCurrentMatch() {
    if (this.totalMatches === 0) return;

    const currentMatchElement = document.getElementById(`match-${this.currentMatchIndex}`);
    if (currentMatchElement && this.jsonContainer) {
      // Scroll the container to show the match
      const containerRect = this.jsonContainer.nativeElement.getBoundingClientRect();
      const matchRect = currentMatchElement.getBoundingClientRect();

      // Calculate scroll position relative to container
      const scrollTop = this.jsonContainer.nativeElement.scrollTop;
      const relativeTop = matchRect.top - containerRect.top + scrollTop;

      // Scroll to center the match in the container
      const containerHeight = this.jsonContainer.nativeElement.clientHeight;
      const targetScroll = relativeTop - (containerHeight / 2);

      this.jsonContainer.nativeElement.scrollTo({
        top: Math.max(0, targetScroll),
        behavior: 'smooth'
      });
    }
  }

  // Handle keyboard shortcuts
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (event.shiftKey) {
        this.previousMatch();
      } else {
        this.nextMatch();
      }
    } else if (event.key === 'F3') {
      event.preventDefault();
      if (event.shiftKey) {
        this.previousMatch();
      } else {
        this.nextMatch();
      }
    }
  }

  // Get search results info
  getSearchInfo(): string {
    if (this.totalMatches === 0) {
      return this.searchText ? 'No matches found' : '';
    }
    return `${this.currentMatchIndex + 1} of ${this.totalMatches}`;
  }
  copyJson() {
    if (!this.JsonData) {
      console.warn("JsonData is empty. Nothing to copy.");
      return;
    }

    // Convert actual JSON to pretty format
    const plainJson = this.highlightedJson ? this.highlightedJson.toString() : JSON.stringify(this.JsonData, null, 2);

    navigator.clipboard.writeText(plainJson).then(() => {
      this.copied = true;

      setTimeout(() => {
        this.copied = false;
      }, 1000); // Hide popup after 1 sec
    });
  }
}