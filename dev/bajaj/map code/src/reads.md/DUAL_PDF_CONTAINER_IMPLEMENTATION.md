# Dual PDF Container Implementation

## Overview
This implementation creates two separate PDF containers that render in parallel, allowing for instant toggling between normal and double-page-width views without re-rendering. The containers automatically synchronize their scroll positions when switching views.

## Key Changes

### 1. Component Properties (pdf.component.ts)

#### Dual Container References
```typescript
@ViewChild('pdfContainerNormal', { static: false }) PdfContainerNormal!: ElementRef;
@ViewChild('pdfContainerDouble', { static: false }) PdfContainerDouble!: ElementRef;
```

#### Separate Annotation Arrays
```typescript
annotationsNormal: Annotation[] = [];
annotationsDouble: Annotation[] = [];
highlightedRectsNormal: any[] = [];
highlightedRectsDouble: any[] = [];
```

#### Active Container Getters
```typescript
get activeContainer(): ElementRef {
    return this.doublePageWidth ? this.PdfContainerDouble : this.PdfContainerNormal;
}

get activeAnnotations(): Annotation[] {
    return this.doublePageWidth ? this.annotationsDouble : this.annotationsNormal;
}
```

### 2. Rendering Strategy

#### Parallel Rendering
The `renderPages()` method now renders both normal and double-width versions simultaneously:

```typescript
for (let pageNum = 1; pageNum <= this.pdfDoc.numPages; pageNum++) {
    await Promise.all([
        this.renderPage(pageNum, false), // Normal width
        this.renderPage(pageNum, true)   // Double width
    ]);
}
```

#### Page Rendering
Each page is rendered with the appropriate width multiplier:

```typescript
async renderPage(pageNumber: number, isDoubleWidth: boolean = false) {
    const widthMultiplier = isDoubleWidth ? 2 : 1;
    // ... render to appropriate container
}
```

### 3. Scroll Position Synchronization ⭐ NEW

#### Automatic Page Sync
When toggling between views, the scroll position is automatically synchronized:

```typescript
private syncScrollPosition(wasPreviouslyDouble: boolean): void {
    // Get source and target containers
    const sourceContainer = wasPreviouslyDouble ? 
        this.PdfContainerDouble?.nativeElement : 
        this.PdfContainerNormal?.nativeElement;
    const targetContainer = wasPreviouslyDouble ? 
        this.PdfContainerNormal?.nativeElement : 
        this.PdfContainerDouble?.nativeElement;
    
    // Scroll to the same page in target container
    const pageIndex = this.currentPage - 1;
    const targetCanvas = targetPageCanvases[pageIndex];
    targetContainer.scrollTo({
        top: targetCanvas.offsetTop,
        behavior: 'smooth'
    });
}
```

#### How It Works
1. User scrolls to page 4 in normal view
2. `currentPage` is tracked by scroll listeners on both containers
3. When user toggles to double-width view:
   - `ngOnChanges` detects the change
   - `syncScrollPosition()` is called
   - Target container scrolls to page 4
4. Works in both directions (normal ↔ double-width)

### 4. Annotation Handling

#### Dual Annotation Processing
The `prepareAnnotationData()` method processes annotations for both containers:

```typescript
// Process for normal container
const canvasNormal = this.PdfContainerNormal.nativeElement.children[index];
// ... transform and store annotation

// Process for double container
const canvasDouble = this.PdfContainerDouble.nativeElement.children[index];
// ... transform and store annotation
```

#### Annotation Drawing
Annotations are drawn on both containers during initialization:

```typescript
private async annotate() {
    for (const annotation of this.annotationsNormal) {
        this.drawAnnotationHighlight(annotation, false);
    }
    for (const annotation of this.annotationsDouble) {
        this.drawAnnotationHighlight(annotation, true);
    }
}
```

### 5. Template Updates (pdf.component.html)

Two containers with visibility toggle:

```html
<!-- Normal width PDF container -->
<div 
    [ngClass]="{'doc-loader': !isDocLoaded, 'hidden': doublePageWidth}"  
    #pdfContainerNormal 
    class="billPdfContainer" 
    [ngStyle]="{ width: width, height: height }">
</div>

<!-- Double width PDF container -->
<div 
    [ngClass]="{'doc-loader': !isDocLoaded, 'hidden': !doublePageWidth}"  
    #pdfContainerDouble 
    class="billPdfContainer" 
    [ngStyle]="{ width: width, height: height }">
</div>
```

### 6. Styling (pdf.component.css)

Added hidden class for visibility toggle:

```css
.hidden {
    display: none !important;
    visibility: hidden !important;
}
```

## Usage

### Toggle Between Views with Scroll Sync

Simply change the `doublePageWidth` input:

```html
<app-pdf 
    [pdfUrl]="pdfUrl" 
    [coordinates]="annotations"
    [doublePageWidth]="isDoubleWidth">
</app-pdf>
```

### Example Workflow

1. **User scrolls to page 4** in normal view
2. **User clicks toggle button** to switch to double-width
3. **Page 4 automatically shows** in double-width view
4. **User scrolls to page 7** in double-width view
5. **User switches back** to normal view
6. **Page 7 automatically shows** in normal view

## Benefits

1. **Instant Switching**: No delay when toggling between normal and double-width views
2. **Scroll Synchronization**: Same page position maintained across both views ⭐
3. **Pre-rendered Content**: Both views are rendered once during initial load
4. **Consistent Annotations**: Annotations are properly positioned in both views
5. **Memory Efficient**: Uses visibility toggle instead of creating/destroying DOM elements
6. **Synchronized State**: Both containers maintain the same PDF state (zoom, page number, scroll position)

## Technical Details

### Scroll Synchronization Flow

```
User Action: Scroll to page 4
    ↓
Scroll Listener: Updates currentPage = 4
    ↓
User Action: Toggle doublePageWidth
    ↓
ngOnChanges: Detects change
    ↓
syncScrollPosition(): Called
    ↓
Target Container: Scrolls to page 4
    ↓
Result: Same page visible in new view
```

### Memory Considerations
- Both containers are rendered in parallel, which doubles the initial rendering time
- Canvas elements are created for both views simultaneously
- Memory usage is approximately 2x compared to single container approach
- Trade-off: Slower initial load for instant view switching + scroll sync

### Performance Optimization
- Parallel rendering using `Promise.all()` minimizes wait time
- Scroll listeners are set up for both containers
- Active container getter ensures operations only affect the visible container
- Smooth scrolling animation when switching views

## Future Enhancements

1. Lazy loading: Render double-width container only when needed
2. Progressive rendering: Load visible pages first, then pre-render others
3. Configurable pre-rendering: Allow disabling parallel rendering if memory is a concern
4. Scroll position caching: Remember scroll positions for faster switching

