import {Injectable} from '@angular/core';
import {PDFDocument, rgb} from 'pdf-lib';

export interface Annotation {
    x: number;
    y: number;
    pageIndex: number;
    height: number;
    width: number;
    pageHeight: number;
    pageWidth: number;
    name: string
}

@Injectable({
    providedIn: 'root',
})
export class PdfannotationService {
    async annotatePdf(inputPdf: Uint8Array, annotations: Annotation[]): Promise<Uint8Array> {
        const pdfDoc = await PDFDocument.load(inputPdf);

        for (const annotation of annotations) {
            const pageIndex = annotation.pageIndex;


            if (pageIndex >= 0 && pageIndex < pdfDoc.getPages().length) {
                const page = pdfDoc.getPages()[pageIndex];

                page.drawRectangle({
                    x: annotation.x,
                    y: annotation.y,
                    width: annotation.width,
                    height: annotation.height,


                    color: rgb(1, 0.933, 0),
                    opacity: 0.3,
                });
            } else {
                console.warn(`Invalid page index: ${pageIndex}`);
            }
        }

        return pdfDoc.save();
    }

    async annotatePdfsoc(inputPdf: Uint8Array, annotations: Annotation[]): Promise<Uint8Array> {
        const pdfDoc = await PDFDocument.load(inputPdf);

        for (const annotation of annotations) {
            const pageIndex = annotation.pageIndex;

            if (pageIndex >= 1 && pageIndex < pdfDoc.getPages().length) {
                const page = pdfDoc.getPages()[pageIndex];

                page.drawRectangle({
                    x: annotation.x,
                    y: annotation.y,
                    width: annotation.width,
                    height: annotation.height,


                    color: rgb(1, 0.933, 0),
                    opacity: 0.3,
                });
            } else {
                console.warn(`Invalid page index: ${pageIndex}`);
            }
        }

        return pdfDoc.save();
    }
}

