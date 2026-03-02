import {AfterViewInit, Component, ElementRef, Input, ViewChild} from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import {APP_CONSTANT} from "../../../../core/constants/app-contants";
import {Annotation} from "../../../../core/services/pdfannotation.service";

@Component({
    selector: 'app-pdf-view',
    templateUrl: './pdf-view.component.html',
    styleUrl: './pdf-view.component.css'
})
export class PdfViewComponent implements  AfterViewInit {
    @ViewChild('pdfCanvas', {static: false}) pdfCanvas!: ElementRef;
    @ViewChild('pdfContainer', {static: false}) pdfContainer!: ElementRef;

    @Input() pdfUrl: string = 'https://vitraya-all-files.s3.amazonaws.com/qc/VCC_10521476_1948_2_1741155023%20-%2024179/VCC_24179_VCC_1137793_CHAMAN%20DEVI_FINAL_2.pdf?response-content-disposition=inline%3B&response-content-type=application%2Fpdf&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIATIY6FA2YRZ7EK6FN%2F20250305%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20250305T061233Z&X-Amz-Expires=604700&X-Amz-SignedHeaders=host&X-Amz-Signature=3c2de303165a9271e3a4e0cbb98b19da32f6ea52c60eac9895385c638640d5d1';
    /*
    bottom: 0.3679
    left: 0.2194
    page_number: 4
    right: 0.9597
    top: 0.3465
     */
    billWidth = 595;
    billHeight = 842;
    @Input() annotations: Annotation[] = [{
        "x": 0.2194,
        "y": 0.3465,
        "pageIndex": 4,
        "height": 0.02140000000000003,
        "width": 0.7403,
        "pageHeight": 0,
        "pageWidth": 0,
        "name": "IGRT With 4 D Gating Without Contrast (Dr. (LT. COL.) ASHOK KUMAR (RTD))"
    }];

    pdfDoc: any;
    scale = 1; // Zoom level

    async ngAfterViewInit() {
        if (this.pdfUrl) {
            await this.loadPDF(this.pdfUrl);
            await this.annotateBill();
        }
    }

    async loadPDF(url: string) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/pdfjs/pdf.worker.min.js';
        const loadingTask = pdfjsLib.getDocument(url);
        this.pdfDoc = await loadingTask.promise;

        for (let pageNum = 1; pageNum <= this.pdfDoc.numPages; pageNum++) {
            await this.renderPage(pageNum);
        }
    }

    async renderPage(pageNumber: number) {
        const page = await this.pdfDoc.getPage(pageNumber);
        const viewport = page.getViewport({scale: this.scale});

        // Create canvas for this page
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        this.billHeight = this.billHeight || viewport.height;
        this.billWidth = this.billWidth || viewport.width;

        const context = canvas.getContext('2d')!;
        const renderContext = {
            canvasContext: context,
            viewport: viewport,
        };

        // Render the PDF page into the canvas
        await page.render(renderContext).promise;

        // Append canvas to the container
        this.pdfContainer.nativeElement.appendChild(canvas);
    }

    /*scrollToAnnotation(annotation: { x: number; y: number; page: number }) {
        // Find the canvas for the specific page
        const canvasList = this.pdfContainer.nativeElement.children;
        const targetCanvas = canvasList[annotation.page - 1]; // Since pages are 1-based

        if (targetCanvas) {
            targetCanvas.scrollIntoView({behavior: 'smooth', block: 'center'});

            // Draw a highlight
            const context = targetCanvas.getContext('2d')!;
            context.fillStyle = 'rgba(255, 255, 0, 0.5)'; // Yellow highlight
            context.fillRect(annotation.x, annotation.y, 100, 20); // Adjust highlight size
        }
    }*/

    scrollToAnnotation(annotation: Annotation, isScroll: boolean = true) {
        const container = this.pdfContainer.nativeElement;

        // Get the canvas of the specified page
        const canvasList = container.children;
        const targetCanvas = canvasList[annotation.pageIndex - 1]; // Since pages are 1-based

        if (targetCanvas) {
            const pageWidth = this.billWidth;
            const pageHeight = this.billHeight;
            const transformedX = annotation.x * pageWidth;
            const transformedY = annotation.y * pageHeight;
            const transformedWidth = annotation.width * pageWidth;
            const transformedHeight = annotation.height * pageHeight;

            const rect = targetCanvas.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();

            if (isScroll) {
                // Calculate scroll position so that the annotation is in view
                const scrollTopOffset = targetCanvas.offsetTop + annotation.y - containerRect.height / 2;

                // Scroll smoothly
                container.scrollTo({
                    top: scrollTopOffset,
                    behavior: 'smooth',
                });
            }

            if (!isScroll) {
                // Draw highlight
                const ctx = targetCanvas.getContext('2d')!;
                ctx.fillStyle = APP_CONSTANT.ANNOTATION_DEFAULT_COLOR_CODE; // Yellow semi-transparent
                ctx.fillRect(transformedX, transformedY, transformedWidth, transformedHeight); // Adjust highlight size
            }
        }
    }

    private async annotateBill() {
        this.annotations.forEach(annotation => {
            this.scrollToAnnotation(annotation, false);
        })
    }
}
