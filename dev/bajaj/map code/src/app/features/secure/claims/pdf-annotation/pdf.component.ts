import { Component, ElementRef, EventEmitter, HostListener, Input, Output, output, SimpleChanges, ViewChild } from '@angular/core';
import * as pdfjsLib from "pdfjs-dist";
import { PDFDocumentProxy } from "pdfjs-dist";
import { APP_CONSTANT } from '../../../../core/constants/app-contants';
import { debounceTime, distinctUntilChanged, pairwise, Subject, Subscription, takeUntil } from 'rxjs';
import { Annotation } from '../../../../core/models/claimDetails/annotation.response';
import { BillTariffService } from '../../../../core/services/bill-tariff.service';
import { environment } from "../../../../../environments/environment";
import { API_URL_CONSTANT } from "../../../../core/constants/api-constants";
import { LoaderService } from "../../../../core/services/loader.service";
import { PageSizeService } from '../../../../core/services/pageSize/page-size.service';

@Component({
    selector: 'app-pdf',
    templateUrl: './pdf.component.html',
    styleUrl: './pdf.component.css'
})
export class PdfComponent {
    // Dual container references for parallel rendering
    @ViewChild('pdfContainerNormal', { static: false }) PdfContainerNormal!: ElementRef;
    @ViewChild('pdfContainerDouble', { static: false }) PdfContainerDouble!: ElementRef;

    @Input() annotationTrigger!: Subject<any>;
    @Input() coordinates: { x: number; y: number; pageIndex?: number; page_number?: number; }[] = [];
    @Input() pdfUrl: string = '';
    @Input() width?: string | number;
    @Input() height?: string | number;
    @Input() fileName?: string | `claimDocument.pdf`;
    @Input() doublePageWidth: boolean = false; // Toggle between normal and double-width views

    billHeight: number = APP_CONSTANT.DEFAULT_BILL_HEIGHT;
    private ngUnsubscribe = new Subject<void>();
    private eventTrigger!: Subscription;
    private annotationScrollSubscription!: Subscription;
    private pdfDoc: PDFDocumentProxy | undefined;

    currentScale: number = 1;

    // Separate annotation arrays for each container
    annotationsNormal: Annotation[] = [];
    annotationsDouble: Annotation[] = [];

    zoomBtnDisable: boolean = false;
    totalPages = 0;
    currentPage: number = 1;
    documentFetched: boolean = true;
    pendingAnnotation: Annotation | null = null;
    isDocLoaded: boolean = false;
    private wheelBusy = false;

    // Separate highlight tracking for each container
    highlightedRectsNormal: any[] = [];
    highlightedRectsDouble: any[] = [];

    // Helper getter to access active container
    get activeContainer(): ElementRef {
        return this.doublePageWidth ? this.PdfContainerDouble : this.PdfContainerNormal;
    }

    get activeAnnotations(): Annotation[] {
        return this.doublePageWidth ? this.annotationsDouble : this.annotationsNormal;
    }

    set activeAnnotations(value: Annotation[]) {
        if (this.doublePageWidth) {
            this.annotationsDouble = value;
        } else {
            this.annotationsNormal = value;
        }
    }

    get activeHighlightedRects(): any[] {
        return this.doublePageWidth ? this.highlightedRectsDouble : this.highlightedRectsNormal;
    }

    set activeHighlightedRects(value: any[]) {
        if (this.doublePageWidth) {
            this.highlightedRectsDouble = value;
        } else {
            this.highlightedRectsNormal = value;
        }
    }

    @HostListener('wheel', ['$event'])
    onWheel(event: WheelEvent) {
        if (!event.ctrlKey) return;
        event.preventDefault();
        if (this.wheelBusy) return;
        this.wheelBusy = true;

        if (event.deltaY < 0) {
            this.zoomIn();
        } else {
            this.zoomOut();
        }

        setTimeout(() => (this.wheelBusy = false), 200);
    }

    constructor(
        private billTariffService: BillTariffService,
        private loaderService: LoaderService,
        private pageSizeService: PageSizeService
    ) { }

    ngOnInit() {
        this.eventTrigger = this.annotationTrigger?.subscribe((annotation) => {
            this.pendingAnnotation = annotation;
            if (this.pdfDoc) {
                this.scrollToAnnotation(annotation, true);
            }
        });

        this.updatePageLayout();
        // Fixed: Store subscription reference and ensure it waits for PDF to be ready
        this.annotationScrollSubscription = this.loaderService.triggerAnnotationScroll$.subscribe(async (annotationData: any) => {
            if (this.isDocLoaded && this.pdfDoc) {
                await this.onclickAnnotationScroll(annotationData);
            } else {
                // Wait for PDF to load before scrolling
                const checkInterval = setInterval(() => {
                    if (this.isDocLoaded && this.pdfDoc) {
                        clearInterval(checkInterval);
                        this.onclickAnnotationScroll(annotationData);
                    }
                }, 100);

                // Timeout after 5 seconds
                setTimeout(() => clearInterval(checkInterval), 1000);
            }
        });
    }

    async ngOnChanges(changes: SimpleChanges): Promise<void> {
        if (changes['pdfUrl'] && this.pdfUrl && !changes['pdfUrl'].firstChange) {
            this.clearPdf();
            await this.pdfInitialisationSteps();
            if (this.pendingAnnotation) {
                this.scrollToAnnotation(this.pendingAnnotation, true);
                this.pendingAnnotation = null;
            }
        }

        // Synchronize scroll position when toggling between views
        if (changes['doublePageWidth'] && !changes['doublePageWidth'].firstChange) {
            this.syncScrollPosition(changes['doublePageWidth'].previousValue);
        }
    }

    clearPdf(): void {
        // Clear both containers
        const normalContainer = this.PdfContainerNormal?.nativeElement;
        const doubleContainer = this.PdfContainerDouble?.nativeElement;

        if (normalContainer) {
            normalContainer.innerHTML = '';
        }
        if (doubleContainer) {
            doubleContainer.innerHTML = '';
        }

        this.annotationsNormal = [];
        this.annotationsDouble = [];
        this.highlightedRectsNormal = [];
        this.highlightedRectsDouble = [];
    }

    async ngAfterViewInit() {
        await this.pdfInitialisationSteps();
    }

    private async pdfInitialisationSteps() {
        this.isDocLoaded = false;
        await this.loadPDF(this.pdfUrl);
        await this.prepareAnnotationData(this.coordinates);
        this.isDocLoaded = true;
        await this.annotate();
        this.setupScrollListener();
        this.loaderService.hide();

    }

    async loadPDF(url: string) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/pdfjs/pdf.worker.min.js';
        if (url) {
            if (!url.includes('amazonaws')) {
                url = encodeURIComponent(url);
                url = `${environment.apiUrl}${API_URL_CONSTANT.FILE_FETCH_URL}?token=${url}`;
            }
            try {
                const loadingTask = pdfjsLib.getDocument({
                    url,
                    httpHeaders: {
                        Authorization: `Bearer ${localStorage.getItem('jwtToken')}`
                    }
                });
                this.pdfDoc = await loadingTask.promise;
                await this.renderPages();
                this.documentFetched = true;
            } catch (error) {
                this.documentFetched = false;
                console.error('Error loading PDF:', error);
            }
        }
    }

    private async renderPages() {
        if (this.pdfDoc) {
            this.totalPages = this.pdfDoc.numPages;
            // Render to both containers in parallel
            for (let pageNum = 1; pageNum <= this.pdfDoc.numPages; pageNum++) {
                await Promise.all([
                    this.renderPage(pageNum, false), // Normal width
                    this.renderPage(pageNum, true)   // Double width
                ]);
            }
        }
    }

    async renderPage(pageNumber: number, isDoubleWidth: boolean = false) {
        const page = await this.pdfDoc?.getPage(pageNumber);
        if (!page) return;

        const widthMultiplier = isDoubleWidth ? 2 : 1;
        const scale = this.currentScale;
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');

        // Add data attribute for easy page identification
        canvas.setAttribute('data-page-number', pageNumber.toString());
        canvas.setAttribute('data-width-type', isDoubleWidth ? 'double' : 'normal');

        // Apply width multiplier to canvas width
        canvas.width = viewport.width * widthMultiplier;
        canvas.height = viewport.height;
        const context = canvas.getContext('2d')!;

        // Scale context if width is doubled
        if (isDoubleWidth) {
            context.scale(2, 1);
        }

        await page.render({ canvasContext: context, viewport }).promise;

        // Append to appropriate container
        const targetContainer = isDoubleWidth ?
            this.PdfContainerDouble.nativeElement :
            this.PdfContainerNormal.nativeElement;
        targetContainer.appendChild(canvas);
    }

    extractFileNameFromUrl(url: string): string {
        const fileNameWithParams = url.split('/').pop();
        return fileNameWithParams ? decodeURIComponent(fileNameWithParams.split('?')[0]) : '';
    }

    private async prepareAnnotationData(coordinates: any[] | null) {
        if (!coordinates || coordinates.length === 0) return;

        // Clear existing annotations when preparing new data
        this.annotationsNormal = [];
        this.annotationsDouble = [];

        for (const item of coordinates) {
            const pageNumber = item.page_number ?? (item.pageIndex ? item.pageIndex : 1);
            const index = pageNumber - 1;

            // Process for normal container
            const canvasNormal = this.PdfContainerNormal.nativeElement.children[index] as HTMLCanvasElement;
            if (canvasNormal) {
                const annotationNormal = this.billTariffService.transformAnnotationCoordinates(
                    item,
                    canvasNormal.width,
                    canvasNormal.height
                );
                if (annotationNormal) {
                    const alreadyExists = this.annotationsNormal.some((a: Annotation) =>
                        a.x === annotationNormal.x &&
                        a.y === annotationNormal.y &&
                        a.width === annotationNormal.width &&
                        a.height === annotationNormal.height &&
                        a.page_number === annotationNormal.page_number
                    );
                    if (!alreadyExists) {
                        this.annotationsNormal.push(annotationNormal);
                    }
                }
            }

            // Process for double container
            const canvasDouble = this.PdfContainerDouble.nativeElement.children[index] as HTMLCanvasElement;
            if (canvasDouble) {
                const annotationDouble = this.billTariffService.transformAnnotationCoordinates(
                    item,
                    canvasDouble.width,
                    canvasDouble.height
                );
                if (annotationDouble) {
                    const alreadyExists = this.annotationsDouble.some((a: Annotation) =>
                        a.x === annotationDouble.x &&
                        a.y === annotationDouble.y &&
                        a.width === annotationDouble.width &&
                        a.height === annotationDouble.height &&
                        a.page_number === annotationDouble.page_number
                    );
                    if (!alreadyExists) {
                        this.annotationsDouble.push(annotationDouble);
                    }
                }
            }
        }
    }

    private async annotate() {
        // Annotate both containers
        for (const annotation of this.annotationsNormal) {
            this.drawAnnotationHighlight(annotation, false);
        }
        for (const annotation of this.annotationsDouble) {
            this.drawAnnotationHighlight(annotation, true);
        }
    }

    // Separated highlighting logic from scrolling logic
    private drawAnnotationHighlight(annotation: Annotation, isDoubleWidth: boolean = this.doublePageWidth) {
        const container = isDoubleWidth ?
            this.PdfContainerDouble?.nativeElement :
            this.PdfContainerNormal?.nativeElement;
        if (!container) return;

        const pageIndex = annotation.pageIndex;
        const targetCanvas = container.children[pageIndex - 1] as HTMLCanvasElement;

        if (targetCanvas && 'x' in annotation && 'y' in annotation) {
            const scale = this.currentScale;
            const ctx = targetCanvas.getContext('2d');

            if (ctx) {
                ctx.fillStyle = APP_CONSTANT.ANNOTATION_DEFAULT_COLOR_CODE;
                ctx.fillRect(
                    annotation.x * scale,
                    annotation.y * scale,
                    annotation.width * scale,
                    annotation.height * scale
                );

                // Store highlight rect for reset
                const highlightedRects = isDoubleWidth ?
                    this.highlightedRectsDouble :
                    this.highlightedRectsNormal;
                highlightedRects.push({
                    pageIndex,
                    x: annotation.x * scale,
                    y: annotation.y * scale,
                    width: annotation.width * scale,
                    height: annotation.height * scale
                });
            }
        }
    }

    scrollToAnnotation(annotation: Annotation | { pageIndex: number }, isScroll: boolean = true) {
        const container = this.activeContainer?.nativeElement;
        if (!container) return;

        const containerRect = container.getBoundingClientRect();
        const pageIndex = annotation.pageIndex;
        const targetCanvas = container.children[pageIndex - 1] as HTMLCanvasElement;

        if (targetCanvas) {
            const scale = this.currentScale;

            if ('x' in annotation && 'y' in annotation) {
                if (!isScroll) {
                    // Only draw, don't scroll
                    this.drawAnnotationHighlight(annotation, this.doublePageWidth);
                } else {
                    // Scroll to annotation with proper scale calculation
                    const scrollTopOffset = targetCanvas.offsetTop + (annotation.y * scale) - (containerRect.height / 2);

                    container.scrollTo({
                        top: scrollTopOffset,
                        behavior: 'smooth'
                    });
                }
            } else {
                // Scroll to page center
                const canvasRect = targetCanvas.getBoundingClientRect();
                const containerHeight = containerRect.height;

                let scrollTopOffset: number;

                if (canvasRect.top + canvasRect.height / 2 < containerHeight / 2) {
                    scrollTopOffset = targetCanvas.offsetTop;
                } else {
                    scrollTopOffset = targetCanvas.offsetTop + targetCanvas.offsetHeight / 1.7 - containerHeight;
                }

                container.scrollTo({
                    top: scrollTopOffset,
                    behavior: 'smooth'
                });
            }
        }
    }

    private setupScrollListener() {
        // Setup listeners for both containers
        const setupListener = (container: HTMLElement) => {
            container.addEventListener('scroll', () => {
                const scrollTop = container.scrollTop;
                const pageCanvases = Array.from(container.children) as HTMLCanvasElement[];
                if (pageCanvases.length === 0) return;

                for (let i = 0; i < pageCanvases.length; i++) {
                    const canvas = pageCanvases[i];
                    const canvasTop = canvas.offsetTop;
                    const canvasBottom = canvasTop + canvas.height;

                    if (scrollTop >= canvasTop && scrollTop < canvasBottom) {
                        this.currentPage = i + 1;
                        break;
                    }
                }
            });
        };

        if (this.PdfContainerNormal?.nativeElement) {
            setupListener(this.PdfContainerNormal.nativeElement);
        }
        if (this.PdfContainerDouble?.nativeElement) {
            setupListener(this.PdfContainerDouble.nativeElement);
        }
    }

    /**
     * Synchronizes scroll position between containers when toggling views
     * Ensures both containers show the same page number
     * @param wasPreviouslyDouble - whether the previous view was double-width
     */
    private syncScrollPosition(wasPreviouslyDouble: boolean): void {
        // Get the source and target containers
        const sourceContainer = wasPreviouslyDouble ?
            this.PdfContainerDouble?.nativeElement :
            this.PdfContainerNormal?.nativeElement;
        const targetContainer = wasPreviouslyDouble ?
            this.PdfContainerNormal?.nativeElement :
            this.PdfContainerDouble?.nativeElement;

        if (!sourceContainer || !targetContainer) return;

        // Calculate scroll position based on current page
        const pageIndex = this.currentPage - 1;
        const targetPageCanvases = Array.from(targetContainer.children) as HTMLCanvasElement[];

        if (pageIndex >= 0 && pageIndex < targetPageCanvases.length) {
            const targetCanvas = targetPageCanvases[pageIndex];

            // Scroll to the same page in the target container
            // Use a small delay to ensure the container is visible
            requestAnimationFrame(() => {
                const scrollTop = targetCanvas.offsetTop;
                targetContainer.scrollTo({
                    top: scrollTop,
                    behavior: 'smooth'
                });
            });
        }
    }


    async zoomIn() {
        if (this.isZoomButtonDisabled()) return;

        this.zoomBtnDisable = true;
        this.currentScale += 0.2;
        await this.scalePages();
        this.enableZoomButton();
    }

    async zoomOut() {
        if (this.isZoomButtonDisabled()) return;

        this.zoomBtnDisable = true;
        this.currentScale = Math.max(0.2, this.currentScale - 0.2);
        await this.scalePages();
        this.enableZoomButton();
    }

    private isZoomButtonDisabled(): boolean {
        return this.zoomBtnDisable;
    }

    private enableZoomButton(): void {
        this.zoomBtnDisable = false;
    }

    private async scalePages(selectedAnnotation?: Annotation): Promise<void> {
        const activeContainer = this.activeContainer.nativeElement;
        const scrollRatio = activeContainer.scrollTop / (activeContainer.scrollHeight || 1);

        // Clear both containers
        this.clearPdf();

        // Re-render pages at new scale for both containers
        await this.renderPages();

        // Re-draw all annotations at new scale for both containers
        await this.annotate();

        // Restore scroll position on active container
        requestAnimationFrame(() => {
            const newScrollTop = activeContainer.scrollHeight * scrollRatio;
            activeContainer.scrollTo({ top: newScrollTop });

            if (selectedAnnotation) {
                this.scrollToAnnotation(selectedAnnotation, true);
            }
        });
    }

    downloadPdf() {
        const pdfDoc = this.pdfDoc;
        const fileName = this.fileName;
        if (!pdfDoc) return;

        pdfDoc.getData().then((data: Uint8Array | any) => {
            const blob = new Blob([data], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            if (typeof fileName === "string") {
                a.download = fileName;
            }
            a.click();

            URL.revokeObjectURL(url);
        });
    }

    updatePageLayout() {
        this.pageSizeService.leftWidth$
            .pipe(
                pairwise(),
                distinctUntilChanged(),
                debounceTime(200),
                takeUntil(this.ngUnsubscribe)
            )
            .subscribe(async ([prev, curr]) => {
                if (prev > curr) {
                    await this.zoomOut();
                } else if (prev < curr) {
                    await this.zoomIn();
                }
            });
    }

    // Fixed: Removed duplicate code and properly handle coordinates at current scale
    async onclickAnnotationScroll(coordinates: any[] | null) {
        if (!coordinates || coordinates.length === 0) return;
        if (!this.pdfDoc || !this.isDocLoaded) {
            console.warn('PDF not ready for annotation scroll');
            return;
        }

        // Reset all existing highlights first
        await this.resetAllPdfHighlights();

        // Process each coordinate
        for (const item of coordinates) {
            const pageNumber = item.page_number ?? (item.pageIndex ? item.pageIndex : 1);
            const index = pageNumber - 1;
            const canvas = this.activeContainer.nativeElement.children[index] as HTMLCanvasElement;

            if (!canvas) {
                console.warn(`Canvas not found for page ${pageNumber}`);
                continue;
            }

            const canvasWidth = canvas.width + 100;
            const canvasHeight = this.billHeight;

            // Transform coordinates based on current canvas size
            const annotation: any = this.billTariffService.transformAnnotationCoordinates(
                item,
                canvasWidth,
                canvasHeight
            );

            //    annotation.y = 696.6641;
            if (!annotation) {
                console.warn('Failed to transform annotation coordinates', item);
                continue;
            }

            // Draw the highlight
            this.drawAnnotationHighlight(annotation, this.doublePageWidth);

            // Scroll to the annotation
            this.scrollToAnnotation(annotation, true);
        }
    }

    // Reset all highlights and re-render affected pages
    async resetAllPdfHighlights() {
        const activeHighlights = this.activeHighlightedRects;
        if (!activeHighlights || activeHighlights.length === 0) return;

        const container = this.activeContainer?.nativeElement;
        if (!container) return;

        // Group rects per page
        const grouped: Record<number, any[]> = {};
        activeHighlights.forEach((rect: any) => {
            const pageIndex = Number(rect.pageIndex ?? 0);
            if (Number.isNaN(pageIndex)) return;
            grouped[pageIndex] = grouped[pageIndex] || [];
            grouped[pageIndex].push(rect);
        });

        // Re-render all affected pages
        const pageIndexes = Object.keys(grouped)
            .map(k => Number(k))
            .filter(n => !Number.isNaN(n));

        try {
            await Promise.all(pageIndexes.map(p => this.reRenderPdfPage(p, this.doublePageWidth)));
            // Clear tracked highlights AFTER re-render
            this.activeHighlightedRects = [];
        } catch (err) {
            console.error('Error while resetting highlights:', err);
        }
    }

    // Re-render a single PDF page into the existing canvas
    async reRenderPdfPage(pageIndex: number, isDoubleWidth: boolean = this.doublePageWidth) {
        if (!this.pdfDoc) {
            console.warn('pdfDocument is not set; cannot re-render page', pageIndex);
            return;
        }

        if (pageIndex <= 0) {
            console.warn('pageIndex should be 1-based:', pageIndex);
            return;
        }

        try {
            const pdfPage = await this.pdfDoc.getPage(pageIndex);
            // Apply width multiplier based on isDoubleWidth parameter
            const widthMultiplier = isDoubleWidth ? 2 : 1;
            const viewport = pdfPage.getViewport({ scale: this.currentScale });

            const container: HTMLElement = isDoubleWidth ?
                this.PdfContainerDouble.nativeElement :
                this.PdfContainerNormal.nativeElement;
            if (!container) throw new Error('Pdf container not found');

            // Find canvas by data attribute
            let canvas = container.querySelector(`canvas[data-page-number="${pageIndex}"]`) as HTMLCanvasElement | null;

            // Fallback: use children index
            if (!canvas) {
                canvas = (container.children[pageIndex - 1] as HTMLCanvasElement) ?? null;
            }

            if (!canvas) {
                console.warn('Canvas for page not found:', pageIndex);
                return;
            }

            const ctx = canvas.getContext('2d');
            if (!ctx) {
                console.warn('Canvas context not found for page', pageIndex);
                return;
            }

            // Handle devicePixelRatio
            const dpr = window.devicePixelRatio || 1;

            // Apply width multiplier to canvas width
            canvas.width = Math.floor(viewport.width * widthMultiplier * dpr);
            canvas.height = Math.floor(viewport.height * dpr);
            canvas.style.width = `${Math.floor(viewport.width * widthMultiplier)}px`;
            canvas.style.height = `${Math.floor(viewport.height)}px`;

            // Apply scaling transform if width is doubled
            if (isDoubleWidth) {
                ctx.setTransform(dpr * 2, 0, 0, dpr, 0, 0);
            } else {
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }

            // Render PDF page
            const renderTask = pdfPage.render({
                canvasContext: ctx,
                viewport
            });

            await renderTask.promise;
        } catch (err) {
            console.error('reRenderPdfPage error for', pageIndex, err);
            throw err;
        }
    }

    ngOnDestroy(): void {
        this.ngUnsubscribe.next();
        this.ngUnsubscribe.complete();
        this.eventTrigger?.unsubscribe();
        this.annotationScrollSubscription?.unsubscribe();
    }

    protected readonly Math = Math;
}