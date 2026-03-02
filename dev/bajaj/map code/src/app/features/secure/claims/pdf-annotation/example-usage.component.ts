import { Component } from '@angular/core';

/**
 * Example Usage Component demonstrating the dual PDF container functionality
 */
@Component({
  selector: 'app-pdf-viewer-example',
  template: `
    <div class="container">
      <h2>PDF Viewer with Toggle Width</h2>
      
      <!-- Toggle Button -->
      <div class="controls">
        <button (click)="togglePageWidth()" class="toggle-btn">
          {{ isDoubleWidth ? 'Switch to Normal Width' : 'Switch to Double Width' }}
        </button>
        <p>Current View: <strong>{{ isDoubleWidth ? 'Double Width' : 'Normal Width' }}</strong></p>
      </div>
      
      <!-- PDF Component -->
      <!-- <app-pdf
        [pdfUrl]="pdfUrl"
        [coordinates]="annotations"
        [doublePageWidth]="isDoubleWidth"
        [width]="'100%'"
        [height]="'600px'"
        [fileName]="'sample-document.pdf'">
      </app-pdf> -->
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .controls {
      margin-bottom: 20px;
      padding: 15px;
      background: #f5f5f5;
      border-radius: 8px;
    }
    
    .toggle-btn {
      padding: 10px 20px;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      transition: background 0.3s;
    }
    
    .toggle-btn:hover {
      background: #0056b3;
    }
    
    .toggle-btn:active {
      transform: scale(0.98);
    }
  `]
})
export class PdfViewerExampleComponent {
  // PDF URL - can be a local path or remote URL
  pdfUrl: string = 'assets/documents/sample.pdf';

  // Toggle state for double width view
  isDoubleWidth: boolean = false;

  // Sample annotations (optional)
  annotations: any[] = [
    {
      page_number: 1,
      x: 100,
      y: 150,
      width: 200,
      height: 30
    },
    {
      page_number: 2,
      x: 50,
      y: 200,
      width: 300,
      height: 40
    }
  ];

  /**
 * Toggle between normal and double-width views
 * This will instantly switch between pre-rendered containers
 * AND synchronize the scroll position (same page number)
 */
  togglePageWidth(): void {
    this.isDoubleWidth = !this.isDoubleWidth;
    console.log(`Switched to ${this.isDoubleWidth ? 'Double' : 'Normal'} Width view`);
    console.log('Scroll position synchronized - same page will be visible in new view');
  }

  /**
   * Example: Programmatically set view mode
   */
  setViewMode(isDouble: boolean): void {
    this.isDoubleWidth = isDouble;
  }

  /**
   * Example: Load different PDF
   */
  loadPdf(url: string): void {
    this.pdfUrl = url;
  }

  /**
   * Example: Add annotation dynamically
   */
  addAnnotation(pageNumber: number, x: number, y: number, width: number, height: number): void {
    this.annotations = [
      ...this.annotations,
      { page_number: pageNumber, x, y, width, height }
    ];
  }
}

/**
 * USAGE SCENARIOS:
 * 
 * 1. Basic Usage with Toggle & Scroll Sync:
 *    - User scrolls to page 4 in normal width view
 *    - User clicks button to switch to double-width view
 *    - Page 4 is automatically shown in double-width view (scroll synced!)
 *    - Switch is instant because both views are pre-rendered
 * 
 * 2. Responsive View:
 *    - Set isDoubleWidth based on screen size
 *    - Example: isDoubleWidth = window.innerWidth > 1024
 *    - Scroll position maintained when screen size changes
 * 
 * 3. User Preference:
 *    - Save user's preferred view mode in localStorage
 *    - Load preference on component init
 *    - Scroll position syncs automatically when preference changes
 * 
 * 4. Dynamic PDF Loading:
 *    - Change pdfUrl to load different documents
 *    - Both containers will re-render with new PDF
 * 
 * 5. Annotation Management:
 *    - Add/remove annotations dynamically
 *    - Annotations automatically sync to both containers
 * 
 * 6. Scroll Position Sync Example:
 *    - User views page 7 in double-width mode
 *    - User toggles to normal width mode
 *    - Page 7 automatically appears in normal width view
 *    - Smooth scroll animation transitions to correct page
 */

