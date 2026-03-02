import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { NgxExtendedPdfViewerComponent, NgxExtendedPdfViewerModule, NgxExtendedPdfViewerService } from 'ngx-extended-pdf-viewer';
import { PDFDocumentProxy } from 'pdfjs-dist';
@Component({
    selector: 'app-pdf-viewer',
    standalone: true,
    imports: [NgxExtendedPdfViewerModule, CommonModule],
    templateUrl: './pdf-viewer.component.html',
    styleUrl: './pdf-viewer.component.css'
})
export class PdfViewerComponent implements OnInit, AfterViewInit {
//     // pdfSrc: string = 'assets/pdf-doc/250003296P_combined_files.pdf';

//     constructor(private pdfService: NgxExtendedPdfViewerService) { }

//     // public onPagesLoaded(event: any): void {
//     //     const pdfViewer = event.source.pdfViewer;
//     //     console.log('Pages loaded. Total pages:', pdfViewer.pagesCount);

//     //     this.pdfData.forEach((item: any, index: number) => {
//     //         const coords = item.bill_line_item_coordinates;
//     //         if (coords && coords.page_number) {
//     //             const pageIndex = coords.page_number - 1; // 0-based

//     //             if (pageIndex >= 0 && pageIndex < pdfViewer.pagesCount) {
//     //                 const pageView = pdfViewer.getPageView(pageIndex);

//     //                 if (pageView) {
//     //                     const viewport = pageView.pdfPage.getViewport({ scale: 1 });
//     //                     const pageHeight = viewport.height;
//     //                     const pageWidth = viewport.width;

//     //                     // Convert normalized coordinates to PDF points
//     //                     // PDF coordinate system: (0,0) is bottom-left
//     //                     // Normalized: top is from top edge
//     //                     const x1 = coords.left * pageWidth;
//     //                     const y1 = (1 - coords.bottom) * pageHeight;
//     //                     const x2 = coords.right * pageWidth;
//     //                     const y2 = (1 - coords.top) * pageHeight;

//     //                     const rect = [x1, y1, x2, y2];
//     //                     console.log(`Adding annotation for item ${index} on page ${coords.page_number}:`, rect);

//     //                     this.pdfService.addEditorAnnotation({
//     //                         annotationType: 9, // Highlight
//     //                         pageIndex: pageIndex,
//     //                         rect: rect,
//     //                         color: [255, 255, 0], // Yellow
//     //                     } as any);
//     //                 } else {
//     //                     console.warn(`PageView not found for page index ${pageIndex}`);
//     //                 }
//     //             } else {
//     //                 console.warn(`Page index ${pageIndex} out of bounds (Total: ${pdfViewer.pagesCount})`);
//     //             }
//     //         }
//     //     });
//     // }

 

// annotationData = {
//   top: 0.3632,
//   bottom: 0.3791,
//   left: 0.0821,
//   right: 0.9409,
//   page_number: 6
// };

// // async onPagesLoaded(event: any) {
// //   const pdf: PDFDocumentProxy = event.source.pdfDocument;
// //   const page = await pdf.getPage(this.annotationData.page_number);

// //   const viewport = page.getViewport({ scale: 1 });

// //   const x = this.annotationData.left * viewport.width;
// //   const y = (1 - this.annotationData.bottom) * viewport.height;
// //   const width =
// //     (this.annotationData.right - this.annotationData.left) * viewport.width;
// //   const height =
// //     (this.annotationData.bottom - this.annotationData.top) * viewport.height;

// //   const annotation = {
// //     id: crypto.randomUUID(),
// //     type: 'highlight',
// //     pageIndex: this.annotationData.page_number - 1,
// //     rect: [x, y, x + width, y + height],
// //     quadPoints: [
// //       x, y + height,
// //       x + width, y + height,
// //       x, y,
// //       x + width, y
// //     ],
// //     color: [255, 255, 0], // yellow
// //     opacity: 0.4
// //   };

// //   // Add annotation via PDF.js
// //   (window as any).PDFViewerApplication?.pdfDocument.annotationStorage.setValue(
// //     annotation.id,
// //     annotation
// //   );

// //   (window as any).PDFViewerApplication?.pdfViewer.refresh();
// // }


    pdfDatarow: any = [
        {
            "row_id": 0,
            "bill_line_item": "Doctor Routine Visit - Medical Oncology/Dr.SANDEEP GOYLE",
            "master_category": "Doctor Fees",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 2000,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 2000,
            "deduction": 0,
            "tariff_rate": 2000,
            "tariff_rate_for_additional_room_type": 2000,
            "cost_depends_on_room_type": false,
            "tariff_amount": 2000,
            "tariff_amount_actual": 2000,
            "admissible_amount": 2000,
            "tariff_application_reference_text": "doctor routine visit - medical oncology/dr.sandeep goyle",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 2000,
            "admissible_amount_without_procedure_construct": 2000,
            "insurerAmount": 2000,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": "SOC",
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 2000,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 2000,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.3632,
                "bottom": 0.3791,
                "left": 0.0821,
                "right": 0.9409,
                "page_number": 6
            },
            "page_number": "2",
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 1,
            "bill_line_item": "Bio Safety Protocol/Medication Charge",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 760,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 760,
            "deduction": 0,
            "tariff_rate": 760,
            "tariff_rate_for_additional_room_type": 760,
            "cost_depends_on_room_type": false,
            "tariff_amount": 760,
            "tariff_amount_actual": 760,
            "admissible_amount": 760,
            "tariff_application_reference_text": "bio safety protocol/medication charge",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 760,
            "admissible_amount_without_procedure_construct": 760,
            "insurerAmount": 760,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 760,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 760,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.4313,
                "bottom": 0.4401,
                "left": 0.0829,
                "right": 0.9421,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 2,
            "bill_line_item": "Disinfection Charges - Ward",
            "master_category": "Service Tax & Other Taxes",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 500,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 500,
            "deduction": 0,
            "tariff_rate": 500,
            "tariff_rate_for_additional_room_type": 500,
            "cost_depends_on_room_type": false,
            "tariff_amount": 500,
            "tariff_amount_actual": 500,
            "admissible_amount": 500,
            "tariff_application_reference_text": "disinfection charges - ward",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 500,
            "admissible_amount_without_procedure_construct": 500,
            "insurerAmount": 500,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": "SOC",
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 500,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 500,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.4456,
                "bottom": 0.4541,
                "left": 0.0829,
                "right": 0.9421,
                "page_number": 6
            },
            "page_number": "36",
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 3,
            "bill_line_item": "GLOVES POWDER FREE 6.5 INCH ENCORE",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 2,
            "unit_amount": 114,
            "allowed_units_by_proc_construct": 2,
            "total_bill_amount": 228,
            "deduction": 0,
            "tariff_rate": 114,
            "tariff_rate_for_additional_room_type": 228,
            "cost_depends_on_room_type": false,
            "tariff_amount": 228,
            "tariff_amount_actual": 228,
            "admissible_amount": 228,
            "tariff_application_reference_text": "gloves powder free 6.5 inch encore",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 228,
            "admissible_amount_without_procedure_construct": 228,
            "insurerAmount": 228,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 114,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 2,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 228,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.5037,
                "bottom": 0.5202,
                "left": 0.0813,
                "right": 0.9413,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 4,
            "bill_line_item": "ALCOHOL SWABS NANZ",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 4,
            "unit_amount": 3,
            "allowed_units_by_proc_construct": 4,
            "total_bill_amount": 12,
            "deduction": 0,
            "tariff_rate": 3,
            "tariff_rate_for_additional_room_type": 12,
            "cost_depends_on_room_type": false,
            "tariff_amount": 12,
            "tariff_amount_actual": 12,
            "admissible_amount": 12,
            "tariff_application_reference_text": "alcohol swabs nanz",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 12,
            "admissible_amount_without_procedure_construct": 12,
            "insurerAmount": 12,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 3,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 4,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 12,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.5282,
                "bottom": 0.563,
                "left": 0.0809,
                "right": 0.9405,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 5,
            "bill_line_item": "CLOSED IV CATHETER SYSTEM 22 G NEXIVA BD",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 1062.5,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 1062.5,
            "deduction": 0,
            "tariff_rate": 1062.5,
            "tariff_rate_for_additional_room_type": 1062.5,
            "cost_depends_on_room_type": false,
            "tariff_amount": 1062.5,
            "tariff_amount_actual": 1062.5,
            "admissible_amount": 1062.5,
            "tariff_application_reference_text": "closed iv catheter system 22 g nexiva bd",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 1062.5,
            "admissible_amount_without_procedure_construct": 1062.5,
            "insurerAmount": 1062.5,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 1062.5,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 1062.5,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.5681,
                "bottom": 0.5844,
                "left": 0.0813,
                "right": 0.9413,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 6,
            "bill_line_item": "DEXAMETHASONE INJ (ALKEM)",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 2,
            "unit_amount": 11.4,
            "allowed_units_by_proc_construct": 2,
            "total_bill_amount": 22.8,
            "deduction": 0,
            "tariff_rate": 11.4,
            "tariff_rate_for_additional_room_type": 22.8,
            "cost_depends_on_room_type": false,
            "tariff_amount": 22.8,
            "tariff_amount_actual": 22.8,
            "admissible_amount": 22.8,
            "tariff_application_reference_text": "dexamethasone inj (alkem)",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 22.8,
            "admissible_amount_without_procedure_construct": 22.8,
            "insurerAmount": 22.8,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 11.4,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 2,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 22.8,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.5898,
                "bottom": 0.6063,
                "left": 0.0817,
                "right": 0.9409,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 7,
            "bill_line_item": "GRANLIFE INJ 3ML",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 140,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 140,
            "deduction": 0,
            "tariff_rate": 140,
            "tariff_rate_for_additional_room_type": 140,
            "cost_depends_on_room_type": false,
            "tariff_amount": 140,
            "tariff_amount_actual": 140,
            "admissible_amount": 140,
            "tariff_application_reference_text": "granlife inj 3ml",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 140,
            "admissible_amount_without_procedure_construct": 140,
            "insurerAmount": 140,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 140,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 140,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.612,
                "bottom": 0.628,
                "left": 0.0821,
                "right": 0.9421,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 8,
            "bill_line_item": "IV.KIT 3M ADVANCE",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 295,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 295,
            "deduction": 0,
            "tariff_rate": 295,
            "tariff_rate_for_additional_room_type": 295,
            "cost_depends_on_room_type": false,
            "tariff_amount": 295,
            "tariff_amount_actual": 295,
            "admissible_amount": 295,
            "tariff_application_reference_text": "iv.kit 3m advance",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 295,
            "admissible_amount_without_procedure_construct": 295,
            "insurerAmount": 295,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 295,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 295,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.6334,
                "bottom": 0.6499,
                "left": 0.0817,
                "right": 0.9417,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 9,
            "bill_line_item": "KEMOCARB 150MG 15ML (HRM)",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 2,
            "unit_amount": 992.2,
            "allowed_units_by_proc_construct": 2,
            "total_bill_amount": 1984.4,
            "deduction": 0,
            "tariff_rate": 992.2,
            "tariff_rate_for_additional_room_type": 1984.4,
            "cost_depends_on_room_type": false,
            "tariff_amount": 1984.4,
            "tariff_amount_actual": 1984.4,
            "admissible_amount": 1984.4,
            "tariff_application_reference_text": "Kemocarb",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 1984.4,
            "admissible_amount_without_procedure_construct": 1984.4,
            "insurerAmount": 1984.4,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": true,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 992.2,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 2,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 1984.4,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.6551,
                "bottom": 0.6716,
                "left": 0.0817,
                "right": 0.9413,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 10,
            "bill_line_item": "MITOTAX 100MG INJ (HRM)",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 4029.3,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 4029.3,
            "deduction": 0,
            "tariff_rate": 4029.3,
            "tariff_rate_for_additional_room_type": 4029.3,
            "cost_depends_on_room_type": false,
            "tariff_amount": 4029.3,
            "tariff_amount_actual": 4029.3,
            "admissible_amount": 4029.3,
            "tariff_application_reference_text": "mitotax 100mg inj (hrm)",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 4029.3,
            "admissible_amount_without_procedure_construct": 4029.3,
            "insurerAmount": 4029.3,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 4029.3,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 4029.3,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.6765,
                "bottom": 0.7024,
                "left": 0.0805,
                "right": 0.9409,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 11,
            "bill_line_item": "NEEDLE 16G 11/2 ROMSON",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 4,
            "unit_amount": 3.7,
            "allowed_units_by_proc_construct": 4,
            "total_bill_amount": 14.8,
            "deduction": 0,
            "tariff_rate": 3.7,
            "tariff_rate_for_additional_room_type": 14.8,
            "cost_depends_on_room_type": false,
            "tariff_amount": 14.8,
            "tariff_amount_actual": 14.8,
            "admissible_amount": 14.8,
            "tariff_application_reference_text": "needle 16g 11/2 romson",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 14.8,
            "admissible_amount_without_procedure_construct": 14.8,
            "insurerAmount": 14.8,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 3.7,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 4,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 14.8,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.7075,
                "bottom": 0.7238,
                "left": 0.0809,
                "right": 0.9413,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 12,
            "bill_line_item": "PHENARGAN (PROMETHAZINE) 2MLINJ",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 14.74,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 14.74,
            "deduction": 0,
            "tariff_rate": 14.74,
            "tariff_rate_for_additional_room_type": 14.74,
            "cost_depends_on_room_type": false,
            "tariff_amount": 14.74,
            "tariff_amount_actual": 14.74,
            "admissible_amount": 14.74,
            "tariff_application_reference_text": "phenargan (promethazine) 2mlinj",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 14.74,
            "admissible_amount_without_procedure_construct": 14.74,
            "insurerAmount": 14.74,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 14.74,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 14.74,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.7292,
                "bottom": 0.7551,
                "left": 0.0809,
                "right": 0.9413,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 13,
            "bill_line_item": "POLYFLUSH 10ML POLYMED(NACL 0.9% PREFILL",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 2,
            "unit_amount": 76,
            "allowed_units_by_proc_construct": 2,
            "total_bill_amount": 152,
            "deduction": 0,
            "tariff_rate": 76,
            "tariff_rate_for_additional_room_type": 152,
            "cost_depends_on_room_type": false,
            "tariff_amount": 152,
            "tariff_amount_actual": 152,
            "admissible_amount": 152,
            "tariff_application_reference_text": "Nacl",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 152,
            "admissible_amount_without_procedure_construct": 152,
            "insurerAmount": 152,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": true,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 76,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 2,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 152,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.7605,
                "bottom": 0.7768,
                "left": 0.0805,
                "right": 0.9413,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 14,
            "bill_line_item": "SAFESET G NEUTRAPUR 180 8 BRAUN",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 561,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 561,
            "deduction": 0,
            "tariff_rate": 561,
            "tariff_rate_for_additional_room_type": 561,
            "cost_depends_on_room_type": false,
            "tariff_amount": 561,
            "tariff_amount_actual": 561,
            "admissible_amount": 561,
            "tariff_application_reference_text": "safeset g neutrapur 180 8 braun",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 561,
            "admissible_amount_without_procedure_construct": 561,
            "insurerAmount": 561,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 561,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 561,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.7822,
                "bottom": 0.7987,
                "left": 0.08,
                "right": 0.9413,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 15,
            "bill_line_item": "SYRINGE 10ML LL 21GX1 WITH NEEDLE BD",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 2,
            "unit_amount": 47,
            "allowed_units_by_proc_construct": 2,
            "total_bill_amount": 94,
            "deduction": 0,
            "tariff_rate": 47,
            "tariff_rate_for_additional_room_type": 94,
            "cost_depends_on_room_type": false,
            "tariff_amount": 94,
            "tariff_amount_actual": 94,
            "admissible_amount": 94,
            "tariff_application_reference_text": "syringe 10ml ll 21gx1 with needle bd",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 94,
            "admissible_amount_without_procedure_construct": 94,
            "insurerAmount": 94,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 47,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 2,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 94,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.8039,
                "bottom": 0.8201,
                "left": 0.0805,
                "right": 0.9409,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 16,
            "bill_line_item": "SYRINGE 20 ML PLAIN W/O NEEDLE BD",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 2,
            "unit_amount": 40.5,
            "allowed_units_by_proc_construct": 2,
            "total_bill_amount": 81,
            "deduction": 0,
            "tariff_rate": 40.5,
            "tariff_rate_for_additional_room_type": 81,
            "cost_depends_on_room_type": false,
            "tariff_amount": 81,
            "tariff_amount_actual": 81,
            "admissible_amount": 81,
            "tariff_application_reference_text": "syringe 20 ml plain w/o needle bd",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 81,
            "admissible_amount_without_procedure_construct": 81,
            "insurerAmount": 81,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 40.5,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 2,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 81,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.8255,
                "bottom": 0.8415,
                "left": 0.0805,
                "right": 0.9405,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 17,
            "bill_line_item": "NEUKINE 300MCG PFS",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 1299.1,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 1299.1,
            "deduction": 0,
            "tariff_rate": 1299.1,
            "tariff_rate_for_additional_room_type": 1299.1,
            "cost_depends_on_room_type": false,
            "tariff_amount": 1299.1,
            "tariff_amount_actual": 1299.1,
            "admissible_amount": 1299.1,
            "tariff_application_reference_text": "neukine 300mcg pfs",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 1299.1,
            "admissible_amount_without_procedure_construct": 1299.1,
            "insurerAmount": 1299.1,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 1299.1,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 1299.1,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.8469,
                "bottom": 0.8717,
                "left": 0.0805,
                "right": 0.9409,
                "page_number": 6
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 18,
            "bill_line_item": "PANONIC 40MG TAB 1X15",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 199.65,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 199.65,
            "deduction": 0,
            "tariff_rate": 199.65,
            "tariff_rate_for_additional_room_type": 199.65,
            "cost_depends_on_room_type": false,
            "tariff_amount": 199.65,
            "tariff_amount_actual": 199.65,
            "admissible_amount": 199.65,
            "tariff_application_reference_text": "panonic 40mg tab 1x15",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 199.65,
            "admissible_amount_without_procedure_construct": 199.65,
            "insurerAmount": 199.65,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 199.65,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 199.65,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.2198,
                "bottom": 0.2548,
                "left": 0.0821,
                "right": 0.9416,
                "page_number": 7
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 19,
            "bill_line_item": "NS 0.9% 100ML FLEXIDRIP",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 2,
            "unit_amount": 47.1,
            "allowed_units_by_proc_construct": 2,
            "total_bill_amount": 94.2,
            "deduction": 0,
            "tariff_rate": 47.1,
            "tariff_rate_for_additional_room_type": 94.2,
            "cost_depends_on_room_type": false,
            "tariff_amount": 94.2,
            "tariff_amount_actual": 94.2,
            "admissible_amount": 94.2,
            "tariff_application_reference_text": "Oplev Flexidrip",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 94.2,
            "admissible_amount_without_procedure_construct": 94.2,
            "insurerAmount": 94.2,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": true,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 47.1,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 2,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 94.2,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.3076,
                "bottom": 0.324,
                "left": 0.0821,
                "right": 0.9416,
                "page_number": 7
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 20,
            "bill_line_item": "NS 0.9% 500 ML GLASS BOTTLE (DENIS)",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 45.8,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 45.8,
            "deduction": 45.8,
            "tariff_rate": 45.8,
            "tariff_rate_for_additional_room_type": 45.8,
            "cost_depends_on_room_type": false,
            "tariff_amount": 0,
            "tariff_amount_actual": 45.8,
            "admissible_amount": 0,
            "tariff_application_reference_text": "ns 0.9% 500 ml glass bottle (denis)",
            "irdai_payable": false,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#fff8de",
            "savings": 45.8,
            "savingsAfterModification": 45.8,
            "admissible_amount_without_procedure_construct": 0,
            "insurerAmount": 0,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 45.8,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 0,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.3291,
                "bottom": 0.3458,
                "left": 0.0813,
                "right": 0.9416,
                "page_number": 7
            },
            "page_number": null,
            "insurer_irdai_payable": false,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 21,
            "bill_line_item": "NS 0.9% 500ML FLEXIDRIP",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 98.49,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 98.49,
            "deduction": 0,
            "tariff_rate": 98.49,
            "tariff_rate_for_additional_room_type": 98.49,
            "cost_depends_on_room_type": false,
            "tariff_amount": 98.49,
            "tariff_amount_actual": 98.49,
            "admissible_amount": 98.49,
            "tariff_application_reference_text": "Oplev Flexidrip",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 98.49,
            "admissible_amount_without_procedure_construct": 98.49,
            "insurerAmount": 98.49,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": true,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 98.49,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 98.49,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.3509,
                "bottom": 0.3673,
                "left": 0.0813,
                "right": 0.9416,
                "page_number": 7
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 22,
            "bill_line_item": "EMESET 4MG TAB(ONDANSETRAN)",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 57.45,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 57.45,
            "deduction": 0,
            "tariff_rate": 57.45,
            "tariff_rate_for_additional_room_type": 57.45,
            "cost_depends_on_room_type": false,
            "tariff_amount": 57.45,
            "tariff_amount_actual": 57.45,
            "admissible_amount": 57.45,
            "tariff_application_reference_text": "Emeset",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 57.45,
            "admissible_amount_without_procedure_construct": 57.45,
            "insurerAmount": 57.45,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": true,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 57.45,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 57.45,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.373,
                "bottom": 0.3891,
                "left": 0.0821,
                "right": 0.9408,
                "page_number": 7
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 23,
            "bill_line_item": "PERINORM 10TAB",
            "master_category": "Medicines & Consumables",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 15.12,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 15.12,
            "deduction": 0,
            "tariff_rate": 15.12,
            "tariff_rate_for_additional_room_type": 15.12,
            "cost_depends_on_room_type": false,
            "tariff_amount": 15.12,
            "tariff_amount_actual": 15.12,
            "admissible_amount": 15.12,
            "tariff_application_reference_text": "perinorm 10tab",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 15.12,
            "admissible_amount_without_procedure_construct": 15.12,
            "insurerAmount": 15.12,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": null,
            "confidence": 0,
            "tariff_matched": false,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 15.12,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 15.12,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.3948,
                "bottom": 0.4109,
                "left": 0.0821,
                "right": 0.942,
                "page_number": 7
            },
            "page_number": null,
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 24,
            "bill_line_item": "Chemotherapy Supramajor/Dr.SANDEEP GOYLE",
            "master_category": "Procedure Charges",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 8150,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 8150,
            "deduction": 0,
            "tariff_rate": 8150,
            "tariff_rate_for_additional_room_type": 8150,
            "cost_depends_on_room_type": false,
            "tariff_amount": 8150,
            "tariff_amount_actual": 8150,
            "admissible_amount": 8150,
            "tariff_application_reference_text": "chemotherapy supramajor/dr.sandeep goyle",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 8150,
            "admissible_amount_without_procedure_construct": 8150,
            "insurerAmount": 8150,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": "SOC",
            "confidence": 0,
            "tariff_matched": true,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 8150,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 8150,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.4637,
                "bottom": 0.4726,
                "left": 0.0817,
                "right": 0.942,
                "page_number": 7
            },
            "page_number": "216",
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        },
        {
            "row_id": 25,
            "bill_line_item": "Chemotherapy Day Care Bed",
            "master_category": "Procedure Charges",
            "level2CategoryName": null,
            "unit": 1,
            "unit_amount": 3000,
            "allowed_units_by_proc_construct": 1,
            "total_bill_amount": 3000,
            "deduction": 0,
            "tariff_rate": 3000,
            "tariff_rate_for_additional_room_type": 3000,
            "cost_depends_on_room_type": false,
            "tariff_amount": 3000,
            "tariff_amount_actual": 3000,
            "admissible_amount": 3000,
            "tariff_application_reference_text": "Room Charges Chemotherapy Day Care Bed Chemotherapy Day Care Bed",
            "irdai_payable": true,
            "procedure_construct_payable": true,
            "procedure_construct_payable_text": "Payable by Procedure Construct",
            "room_type": "Day Care Bed",
            "color": "#ffffff",
            "savings": 0,
            "savingsAfterModification": 3000,
            "admissible_amount_without_procedure_construct": 3000,
            "insurerAmount": 3000,
            "insurer_unit": null,
            "remarks": null,
            "deleted": false,
            "added": false,
            "updated": false,
            "coordinates": null,
            "matched_document": "SOC",
            "confidence": 0,
            "tariff_matched": true,
            "construct_remarks": "default construct",
            "included_in_package": true,
            "included_in_procedure": true,
            "construct_matched_item": "",
            "percentage_adjudicated": false,
            "tariff_per_unit_amount": 3000,
            "procedure_construct_savings": 0,
            "allowed_quantity_by_construct": 1,
            "procedure_construct_payable_boolean": true,
            "insurer_amount": 3000,
            "mapped_hospital_room_type": null,
            "line_item_coordinates": {
                "width": null,
                "height": null,
                "left": null,
                "top": null
            },
            "bill_line_item_coordinates": {
                "top": 0.5222,
                "bottom": 0.5311,
                "left": 0.0813,
                "right": 0.9412,
                "page_number": 7
            },
            "page_number": "269",
            "insurer_irdai_payable": true,
            "insurer_procedure_construct_payable": null,
            "insurer_unit_actual": null,
            "insurer_unit_amount": null,
            "insurer_bill_amount": null,
            "insurer_tariff_rate": null,
            "insurer_tariff_amount": null,
            "insurer_savings": null,
            "insurer_remarks": null,
            "insurer_amount_actual": null,
            "insurer_bill_line_item": null,
            "reAssigned": false,
            "reAssignementResolved": false,
            "line_item_date": null,
            "insurer_line_item_date": null,
            "cover_master": "DCPS",
            "insurer_cover_master": null
        }
    ]

//     // ngOnInit(): void {
//     //     this.pdfSrc = 'assets/pdf-doc/250003296P_combined_files.pdf';
//     // }

//     ngAfterViewInit(): void {
//         // this.pdfSrc = 'assets/pdf-doc/file-sample_150kB.pdf';

//         //this.highlightSpecificItems([3, 7, 15]);// Example row IDs to highlight
//     }


// //     onPagesLoaded(event: any) {
// //   const pdf = event.source.pdfDocument;

// //   pdf.getPage(6).then((page:any) => {
// //     const viewport = page.getViewport({ scale: 1 });

// //     const x = 0.08 * viewport.width;
// //     const y = (1 - 0.38) * viewport.height;
// //     const w = (0.94 - 0.08) * viewport.width;
// //     const h = (0.38 - 0.36) * viewport.height;

// //     const annotation = {
// //       id: crypto.randomUUID(),
// //       type: 'highlight',
// //       pageIndex: 5,
// //       rect: [x, y, x + w, y + h],
// //       quadPoints: [
// //         x, y + h, x + w, y + h,
// //         x, y,     x + w, y
// //       ],
// //       color: [255, 255, 0],
// //       opacity: 0.4
// //     };

// //     (window as any)
// //       .PDFViewerApplication
// //       .pdfDocument
// //       .annotationStorage
// //       .setValue(annotation.id, annotation);

// //     (window as any).PDFViewerApplication.pdfViewer.refresh();
// //   });
// // }



// @ViewChild('pdfViewer') pdfViewer!: NgxExtendedPdfViewerComponent;
  
// pdfSrc = 'assets/pdf-doc/250003296P_combined_files.pdf';
// //   pdfData: any[] = []; // Your data from the document

//   ngOnInit() {
//     // Initialize your pdfData here
//     // this.pdfData = [
//     //   // ... your data array
//     // ];
//   }

//   onPagesLoaded(event: any) {
//     // Wait a bit for PDF to fully render
//     setTimeout(() => {
//       this.highlightCoordinates();
//     }, 10000);
//   }

//   highlightCoordinates() {
//     const PDFViewerApplication = (window as any).PDFViewerApplication;
//     if (!PDFViewerApplication) {
//       console.error('PDFViewerApplication not found');
//       return;
//     }

//     this.pdfData.forEach((item:any , index:any) => {
//       const coords = item.bill_line_item_coordinates;
//       if (!coords) return;

//       const pageNumber = coords.page_number;
//       if (!pageNumber) return;

//       this.addHighlightToPage(
//         pageNumber,
//         coords.left,
//         coords.top,
//         coords.right,
//         coords.bottom,
//         item.bill_line_item,
//         item.color || '#ffff00'
//       );
//     });
//   }

//   addHighlightToPage(
//     pageNum: number,
//     left: number,
//     top: number,
//     right: number,
//     bottom: number,
//     label: string,
//     color: string
//   ) {
//     const PDFViewerApplication = (window as any).PDFViewerApplication;
//     const pdfViewer = PDFViewerApplication.pdfViewer;
    
//     if (!pdfViewer) return;

//     // Get the page view
//     const pageView = pdfViewer.getPageView(pageNum - 1);
//     if (!pageView) return;

//     const page = pageView.div;
//     const viewport = pageView.viewport;

//     // Create highlight overlay
//     const highlight = document.createElement('div');
//     highlight.className = 'pdf-highlight-overlay';
//     highlight.title = label;

//     // Calculate pixel positions from normalized coordinates (0-1)
//     const pageWidth = viewport.width;
//     const pageHeight = viewport.height;

//     const leftPx = left * pageWidth;PdfViewerComponent
//     const topPx = top * pageHeight;
//     const widthPx = (right - left) * pageWidth;
//     const heightPx = (bottom - top) * pageHeight;

//     // Apply styles
//     highlight.style.position = 'absolute';
//     highlight.style.left = `${leftPx}px`;
//     highlight.style.top = `${topPx}px`;
//     highlight.style.width = `${widthPx}px`;
//     highlight.style.height = `${heightPx}px`;
//     highlight.style.backgroundColor = this.hexToRgba(color, 0.3);
//     highlight.style.border = `2px solid ${color}`;
//     highlight.style.pointerEvents = 'auto';
//     highlight.style.cursor = 'pointer';
//     highlight.style.zIndex = '100';

//     // Add click event
//     highlight.addEventListener('click', () => {
//       this.onHighlightClick(label);
//     });

//     // Add to page
//     page.appendChild(highlight);
//   }

//   hexToRgba(hex: string, alpha: number): string {
//     // Remove # if present
//     hex = hex.replace('#', '');
    
//     // Parse hex values
//     const r = parseInt(hex.substring(0, 2), 16);
//     const g = parseInt(hex.substring(2, 4), 16);
//     const b = parseInt(hex.substring(4, 6), 16);
    
//     return `rgba(${r}, ${g}, ${b}, ${alpha})`;
//   }

//   onHighlightClick(label: string) {
//     console.log('Clicked on:', label);
//     // Add your custom logic here
//     alert(`Clicked on: ${label}`);
//   }

//   // Method to clear all highlights
//   clearHighlights() {
//     const highlights = document.querySelectorAll('.pdf-highlight-overlay');
//     highlights.forEach(h => h.remove());
//   }

//   // Method to highlight specific items
//   highlightSpecificItems(rowIds: number[]) {
//     this.clearHighlights();

//     const filteredData = this.pdfData.filter((item:any) =>
//       rowIds.includes(item.row_id)
//     );

//     filteredData.forEach((item:any) => {
//       const coords = item.bill_line_item_coordinates;
//       if (!coords) return;

//       this.addHighlightToPage(
//         coords.page_number,
//         coords.left,
//         coords.top,
//         coords.right,
//         coords.bottom,
//         item.bill_line_item,
//         item.color || '#ffff00'
//       );
//     });
//   }

//   // Method to scroll to specific item
//   scrollToItem(rowId: number) {
//     const item = this.pdfData.find((i:any) => i.row_id === rowId);
//     if (!item || !item.bill_line_item_coordinates) return;

//     const PDFViewerApplication = (window as any).PDFViewerApplication;
//     const pageNumber = item.bill_line_item_coordinates.page_number;
    
//     if (PDFViewerApplication && pageNumber) {
//       PDFViewerApplication.pdfViewer.scrollPageIntoView({
//         pageNumber: pageNumber,
//         destArray: [
//           null,
//           { name: 'XYZ' },
//           null,
//           item.bill_line_item_coordinates.top * 
//             PDFViewerApplication.pdfViewer.getPageView(pageNumber - 1).viewport.height,
//           null
//         ]
//       });
//     }
//   }



 pdfSrc: string = 'assets/pdf-doc/250003296P_combined_files.pdf';
  pdfData: any[] = [];
  renderedPages: Set<number> = new Set();

  constructor(private pdfService: NgxExtendedPdfViewerService) {}

  ngOnInit() {
    // Initialize your data
    this.initializePdfData();
  }

  ngAfterViewInit() {
    // Additional initialization if needed
  }

  initializePdfData() {
    this.pdfData = this.pdfDatarow;
  }

  onPageRendered(event: any) {
    const pageNumber = event.pageNumber;
    
    // Avoid duplicate rendering
    if (this.renderedPages.has(pageNumber)) {
      return;
    }
    this.renderedPages.add(pageNumber);

    console.log(`Page ${pageNumber} rendered`);
    
    // Add highlights for this page
    setTimeout(() => {
      this.addHighlightsForPage(pageNumber);
    }, 300);
  }

  addHighlightsForPage(pageNumber: number) {
    // Filter items for this page
    const pageItems = this.pdfData.filter(item => 
      item.bill_line_item_coordinates?.page_number === pageNumber
    );

    if (pageItems.length === 0) return;

    // Get the page container
    const pageContainer = document.querySelector(
      `.page[data-page-number="${pageNumber}"]`
    ) as HTMLElement;

    if (!pageContainer) {
      console.warn(`Page container not found for page ${pageNumber}`);
      return;
    }

    // Get page dimensions
    const textLayer = pageContainer.querySelector('.textLayer') as HTMLElement;
    const canvasWrapper = pageContainer.querySelector('.canvasWrapper') as HTMLElement;
    
    if (!textLayer && !canvasWrapper) {
      console.warn(`Text layer not found for page ${pageNumber}`);
      return;
    }

    const referenceElement = textLayer || canvasWrapper;
    const pageWidth = referenceElement.offsetWidth;
    const pageHeight = referenceElement.offsetHeight;

    console.log(`Page ${pageNumber} dimensions: ${pageWidth} x ${pageHeight}`);

    // Add highlights for each item
    pageItems.forEach(item => {
      this.createHighlight(
        pageContainer,
        item,
        pageWidth,
        pageHeight
      );
    });
  }

  createHighlight(
    pageContainer: HTMLElement,
    item: any,
    pageWidth: number,
    pageHeight: number
  ) {
    const coords = item.bill_line_item_coordinates;
    if (!coords) return;

    // Remove existing highlight if present
    const existingHighlight = pageContainer.querySelector(
      `[data-row-id="${item.row_id}"]`
    );
    if (existingHighlight) {
      existingHighlight.remove();
    }

    // Create highlight element
    const highlight = document.createElement('div');
    highlight.className = 'pdf-highlight-overlay';
    highlight.setAttribute('data-row-id', item.row_id.toString());
    highlight.title = item.bill_line_item;

    // Calculate positions
    const leftPx = coords.left * pageWidth;
    const topPx = coords.top * pageHeight;
    const widthPx = (coords.right - coords.left) * pageWidth;
    const heightPx = (coords.bottom - coords.top) * pageHeight;

    // Determine highlight color
    let bgColor = '#ffff00'; // default yellow
    if (item.color && item.color !== '#ffffff') {
      bgColor = item.color;
    }
    if (item.irdai_payable === false) {
      bgColor = '#ff6b6b'; // red for non-payable items
    }

    // Apply styles
    Object.assign(highlight.style, {
      position: 'absolute',
      left: `${leftPx}px`,
      top: `${topPx}px`,
      width: `${widthPx}px`,
      height: `${heightPx}px`,
      backgroundColor: this.hexToRgba(bgColor, 0.25),
      border: `2px solid ${bgColor}`,
      borderRadius: '3px',
      zIndex: '100',
      pointerEvents: 'auto',
      cursor: 'pointer'
    });

    // Add click event
    highlight.addEventListener('click', (e) => {
      e.stopPropagation();
      this.onHighlightClick(item);
    });

    // Add hover tooltip
    highlight.addEventListener('mouseenter', () => {
      this.showTooltip(highlight, item);
    });

    highlight.addEventListener('mouseleave', () => {
      this.hideTooltip();
    });

    // Append to page container
    pageContainer.appendChild(highlight);
  }

  showTooltip(element: HTMLElement, item: any) {
    let tooltip = document.getElementById('pdf-highlight-tooltip');
    
    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.id = 'pdf-highlight-tooltip';
      tooltip.style.cssText = `
        position: fixed;
        background: rgba(0, 0, 0, 0.9);
        color: white;
        padding: 10px 15px;
        border-radius: 5px;
        font-size: 12px;
        max-width: 300px;
        z-index: 10000;
        pointer-events: none;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
      `;
      document.body.appendChild(tooltip);
    }

    const rect = element.getBoundingClientRect();
    tooltip.innerHTML = `
      <strong>${item.bill_line_item}</strong><br>
      Category: ${item.master_category}<br>
      Amount: ₹${item.total_bill_amount}<br>
      Payable: ${item.irdai_payable ? 'Yes' : 'No'}
    `;
    
    tooltip.style.left = `${rect.left}px`;
    tooltip.style.top = `${rect.top - tooltip.offsetHeight - 10}px`;
    tooltip.style.display = 'block';
  }

  hideTooltip() {
    const tooltip = document.getElementById('pdf-highlight-tooltip');
    if (tooltip) {
      tooltip.style.display = 'none';
    }
  }

  onHighlightClick(item: any) {
    console.log('Clicked item:', item);
    alert(`${item.bill_line_item}\nAmount: ₹${item.total_bill_amount}`);
  }

  hexToRgba(hex: string, alpha: number): string {
    hex = hex.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // Public methods for external control
  clearAllHighlights() {
    const highlights = document.querySelectorAll('.pdf-highlight-overlay');
    highlights.forEach(h => h.remove());
    this.renderedPages.clear();
  }

  highlightSpecificItems(rowIds: number[]) {
    // Clear existing highlights
    this.clearAllHighlights();
    
    // Filter data
    const filteredData = this.pdfData.filter(item => 
      rowIds.includes(item.row_id)
    );
    
    // Get unique page numbers
    const pages = new Set(
      filteredData
        .map(item => item.bill_line_item_coordinates?.page_number)
        .filter(p => p != null)
    );
    
    // Re-render highlights for those pages
    pages.forEach(pageNum => {
      this.addHighlightsForPage(pageNum);
    });
  }

  scrollToItem(rowId: number) {
    const item = this.pdfData.find(i => i.row_id === rowId);
    if (!item?.bill_line_item_coordinates) return;

    const pageNumber = item.bill_line_item_coordinates.page_number;
    const element = document.querySelector(
      `[data-row-id="${rowId}"]`
    ) as HTMLElement;

    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
      });
      
      // Flash effect
      element.style.boxShadow = '0 0 20px rgba(255, 0, 0, 0.8)';
      setTimeout(() => {
        element.style.boxShadow = '';
      }, 2000);
    }
  }
}
