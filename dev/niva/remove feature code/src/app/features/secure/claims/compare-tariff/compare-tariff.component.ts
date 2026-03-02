import {
    AfterViewInit,
    Component,
    ElementRef,
    EventEmitter,
    HostListener,
    Input,
    OnDestroy,
    OnInit,
    Output,
    ViewChild
} from '@angular/core';
import {debounceTime, Subject, takeUntil} from "rxjs";
import {ClaimDetailsResponse} from "../../../../core/models/claimDetails/claimDetails-response";
import {TariffDataResponse} from "../../../../core/models/claimDetails/tariffData-response";
import {SafeResourceUrl} from "@angular/platform-browser";
import {MASTER_CATEGORY_LIST, INSURER_REMARKS_LIST} from "../../../../core/constants/data_contants";
import {SaveTariffUpdate} from "../../../../core/models/claim/saveTariffUpdate";
import {Annotation} from "../../../../core/services/pdfannotation.service";
import {LoaderService} from "../../../../core/services/loader.service";
import {FormArray, FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {ClaimDetailsService} from "../../../../core/services/claim-details.service";
import {AlertService} from "../../../../core/services/alert.service";
import {RestAPIResponse} from "../../../../core/models/response/rest-api-response";
import {BillTariffService} from "../../../../core/services/bill-tariff.service";
import {tariffRateValidator} from "../../../../validators/tariffRateValidators";
import * as pdfjsLib from "pdfjs-dist";
import {DocumentsNameWithLocation} from "../../../../core/models/claimDetails/DocumentsNameWithLocation";
import {APP_CONSTANT} from "../../../../core/constants/app-contants";

@Component({
    selector: 'app-compare-tariff',
    templateUrl: './compare-tariff.component.html',
    styleUrl: './compare-tariff.component.css'
})
export class CompareTariffComponent implements OnInit, AfterViewInit, OnDestroy {
    private ngUnsubscribe = new Subject<void>();
    @ViewChild('closeModal') closeModal: ElementRef | undefined
    @Input() claimData!: ClaimDetailsResponse;
    @Output() refreshClaimDataEvent = new EventEmitter<string>();
    @Output() splitViewEvent = new EventEmitter<string>();
    @Output() backBtnPressed = new EventEmitter<string>();

    addTopFixedClass: boolean = false;
    bottomBoxFixedClass: boolean = false;
    addTopFixedSoc: boolean = false;
    tariffDataList: TariffDataResponse[] = [];
    groupedOrderedData: { category: string, values: TariffDataResponse[] }[] = [];
    socAnhDocUrl: SafeResourceUrl | undefined = undefined;
    masterCategoryList = MASTER_CATEGORY_LIST;
    maxRowId: number = 0;
    activeSections: number[] = [0];
    draggedRows: TariffDataResponse[] = [];
    checkedElem: TariffDataResponse[] = [];
    draggedRowCount: number = 0;
    addRowForm: any;
    billTariffDataForm: FormGroup = {} as FormGroup;
    tariffRowData: TariffDataResponse = {} as TariffDataResponse;
    saveTariffUpdate: SaveTariffUpdate = {} as SaveTariffUpdate;
    newLineItem: TariffDataResponse[] = [] as TariffDataResponse[];
    editedLineItems: TariffDataResponse[] = [] as TariffDataResponse[];
    deletedLineItems: TariffDataResponse[] = [] as TariffDataResponse[];
    searchQuery: string = '';
    isSaving = false;
    showSaveTariffBtn = false;
    show: boolean = true;
    noDataHide: boolean = true;
    isEditedLineItemError: boolean = false;
    isResizing = false;
    lastDownX = 0;
    @ViewChild('fullscreenDiv') fullscreenDiv!: ElementRef;
    @ViewChild('pdfViewer') pdfViewer!: ElementRef;
    searchQuery$ = new Subject<string>();
    insurerRemarkList = INSURER_REMARKS_LIST;
    protected readonly window = window;

    /* PDF JS variables */
    isRowDragging: boolean = false;
    @ViewChild('pdfCanvas', {static: false}) pdfCanvas!: ElementRef;
    @ViewChild('pdfContainer', {static: false}) pdfContainer!: ElementRef;
    @ViewChild('socPdfContainer', {static: false}) socPdfContainer!: ElementRef;
    pdfDoc: any;
    socAnhPdfDoc: any;
    isSocVisible: boolean = false;
    scale = 1; // Zoom level
    socScale = 1; // Zoom level
    billAnnotations: Annotation[] = [];
    socAnhAnnotations: Annotation[] = [];
    billWidth: number = APP_CONSTANT.DEFAULT_BILL_WIDTH;
    billHeight: number = APP_CONSTANT.DEFAULT_BILL_HEIGHT;
    socAnhWidth: number = APP_CONSTANT.DEFAULT_BILL_SOC_WIDTH;
    socAnhHeight: number = APP_CONSTANT.DEFAULT_BILL_SOC_HEIGHT;
    currentPage = 1;
    totalPages = 0;
    socTotalPages = 1;
    showAlertForInsurer = false;
    insurerLineItemAmount: number = 0;
    requestedLineItemAmount: number = 0;
    categoryIndex: number = 0;
    lineItemIndex: number = 0;

    billFileName: string = '';
    socFileName: string = '';
    zoomBtnDisable: boolean = false;
    coordinates: any = [];
    socCoordinates: any = [];
    pdfurl: string = '';
    socpdfurl: string = ''
  anhpdfurl: string = '';
  billLineItemClickEvent = new Subject<any>();
    lineItemClickEvent = new Subject<any>();
    MAX_AMOUNT = APP_CONSTANT.MAX_AMOUNT;
  selectedDoc: 'SOC' | 'ANH' | null = null;
  selectedPdfUrl: string = '';
  anhCoordinates: any;
  docAvailable: boolean = false;

    /* PDF JS variables */
    constructor(private loaderService: LoaderService, private formBuilder: FormBuilder,
                private claimDetailService: ClaimDetailsService, private alertService: AlertService,
                private el: ElementRef, private billTariffService: BillTariffService) {
    }

    ngOnInit(): void {
        this.getCoordinates();
        if (this.claimData && this.claimData?.billS3Url && this.claimData?.billDocAvailable) {
            this.pdfurl = (this.claimData.billS3Url);
            this.docAvailable = (this.claimData.billDocAvailable);
        }

        // if (this.claimData && this.claimData.documentsNameWithLocation && this.claimData.documentsNameWithLocation?.soc) {
        //     this.socpdfurl = this.claimData.documentsNameWithLocation.soc;
        // } else if (this.claimData && this.claimData.documentsNameWithLocation?.anh) {
        //     this.socpdfurl = this.claimData.documentsNameWithLocation.anh;
        // }

      if (this.claimData?.documentsNameWithLocation) {
        const docs = this.claimData.documentsNameWithLocation;

        if (docs.soc) {
          this.socpdfurl = docs.soc;
        }

        if (docs.anh) {
          this.anhpdfurl = docs.anh;
        }
      }

      // Default selection: SOC first, then ANH
      if (this.socpdfurl) {
        this.selectedDoc = 'SOC';
        this.selectedPdfUrl = this.socpdfurl;
      } else if (this.anhpdfurl) {
        this.selectedDoc = 'ANH';
        this.selectedPdfUrl = this.anhpdfurl;
      }

        // Initialize search query
        this.searchQuery = '';
        this.addRowForm = this.formBuilder.group({
            masterCategory: new FormControl('', [Validators.required]),
            billLineItem: new FormControl('', [Validators.required]),
            unit: new FormControl(0, [Validators.required, Validators.pattern('[1-9][0-9]*')]),
            unitAmount: new FormControl(0, [Validators.required, Validators.pattern('[1-9][0-9]*')]),
            // tariffRate: new FormControl(0, [Validators.required, Validators.pattern('[1-9][0-9]*')]),
            irdaiNonPayable: new FormControl(false, [Validators.required]),
            changeRemarks: new FormControl('', [Validators.required])
        }, {validators: tariffRateValidator()});

        this.billTariffDataForm = this.formBuilder.group({
            billLineItemsList: this.formBuilder.array([]) // Create form structure for bill tariff data
        });

        if (this.claimData) {
            this.populateBillTariffData();
        }

        // update for Search
        this.searchQuery$.pipe(
            debounceTime(300) // wait 300ms after the user stops typing
        ).subscribe(query => {
            this.searchQuery = query;
            this.filterLineItems(); // Apply filtering when search query changes
        });
    }

    getCoordinates() {
        this.coordinates = (this.claimData?.tariffData || [])
            .map(item => item?.bill_line_item_coordinates)
            .filter(coord => coord && coord.top != null && coord.bottom != null && coord.left != null && coord.right != null && coord.page_number != null);

        this.socCoordinates = (this.claimData?.tariffData || [])
            .map(item => {
                const coords = item.line_item_coordinates || {};
                return {
                    page_number: Number(item.page_number),
                    left: coords.left,
                    top: coords.top,
                    width: coords.width,
                    height: coords.height
                    // Convert to number here
                };
            })
            .filter(coord =>
                coord &&
                coord.height != null &&
                coord.left != null &&
                coord.width != null &&
                coord.top != null &&
                coord.page_number != null &&
                !isNaN(coord.page_number) // Also check for valid number
            );

    }

    async ngAfterViewInit() {
        await this.loadPDF(this.claimData.billS3Url, this.claimData.documentsNameWithLocation);

        const billUrl = this.claimData.billS3Url != null
            ? this.claimData.billS3Url : this.claimData.claimDocumentMaster[0].preSignedUrl
        this.billFileName = this.extractFileNameFromUrl(billUrl);
        await this.prepareAnnotationData(this.claimData.tariffData ? this.claimData.tariffData : null);
        await this.annotateBill();
    }

    extractFileNameFromUrl(url: string): string {
        // Split the URL by '/' and get the last part
        if (url != null) {
            const fileNameWithParams = url.split('/').pop();
            if (fileNameWithParams) {
                // Remove query parameters and decode the file name
                return decodeURIComponent(fileNameWithParams.split('?')[0]);
            }
        }
        return '';
    }

    private populateBillTariffData() {
        this.tariffDataList = this.claimData.tariffData as TariffDataResponse[];
        if (this.tariffDataList && this.tariffDataList.length > 0) {
            this.maxRowId = Math.max(...this.tariffDataList.map(item => item.row_id));
        }

        this.groupedOrderedData = this.billTariffService.getOrderedLineItems(this.tariffDataList);
        this.populateBillTariffFormData();

        // Apply search filtering after data is populated
        setTimeout(() => {
            this.filterLineItems();
        }, 0);
    }

    private populateBillTariffFormData() {
        const categoriesArray = this.billLineItemsList;
        this.groupedOrderedData.forEach((category: any) => {
            const categoryGroup = this.formBuilder.group({
                category: category.category,
                lineItems: this.formBuilder.array([])
            });

            const valuesArray = categoryGroup.get('lineItems') as FormArray;
            category.values.forEach((row: any) => {
                const rowGroup = this.formBuilder.group({
                    row_id: row.row_id,
                    bill_line_item: row.bill_line_item,
                    master_category: row.master_category,
                    level2CategoryName: row.level2CategoryName,
                    unit: row.unit,
                    unit_amount: row.unit_amount,
                    allowed_units_by_proc_construct: row.allowed_units_by_proc_construct,
                    total_bill_amount: row.total_bill_amount,
                    deduction: row.deduction,
                    tariff_rate: row.tariff_rate,
                    tariff_rate_for_additional_room_type: row.tariff_rate_for_additional_room_type,
                    cost_depends_on_room_type: row.cost_depends_on_room_type,
                    tariff_amount: row.tariff_amount,
                    tariff_amount_actual: row.tariff_amount_actual,
                    admissible_amount: row.admissible_amount,
                    tariff_application_reference_text: row.tariff_application_reference_text,
                    irdai_payable: row.irdai_payable,
                    procedure_construct_payable: row.procedure_construct_payable,
                    procedure_construct_payable_text: row.procedure_construct_payable_text,
                    room_type: row.room_type,
                    color: row.color,
                    savings: row.savings,
                    savingsAfterModification: row.savingsAfterModification,
                    admissible_amount_without_procedure_construct: row.admissible_amount_without_procedure_construct,
                    insurerAmount: row.insurerAmount,
                    insurer_unit: row.insurer_unit,
                    remarks: row.remarks,
                    deleted: row.deleted,
                    coordinates: row.coordinates,
                    matched_document: row.matched_document,
                    confidence: row.confidence,
                    tariff_matched: row.tariff_matched,
                    construct_remarks: row.construct_remarks,
                    included_in_package: row.included_in_package,
                    included_in_procedure: row.included_in_procedure,
                    construct_matched_item: row.construct_matched_item,
                    percentage_adjudicated: row.percentage_adjudicated,
                    tariff_per_unit_amount: row.tariff_per_unit_amount,
                    procedure_construct_savings: row.procedure_construct_savings,
                    allowed_quantity_by_construct: row.allowed_quantity_by_construct,
                    procedure_construct_payable_boolean: row.procedure_construct_payable_boolean,
                    insurer_amount: row.insurer_amount,
                    mapped_hospital_room_type: row.mapped_hospital_room_type,
                    line_item_coordinates: row.line_item_coordinates,
                    bill_line_item_coordinates: row.bill_line_item_coordinates,
                    page_number: row.page_number,
                    insurer_irdai_payable: row.insurer_irdai_payable,
                    insurer_procedure_construct_payable: row.insurer_procedure_construct_payable,
                    insurer_unit_actual: row.insurer_unit_actual,
                    insurer_unit_amount: row.insurer_unit_amount,
                    insurer_bill_amount: row.insurer_bill_amount,
                    insurer_tariff_rate: row.insurer_tariff_rate,
                    insurer_tariff_amount: row.insurer_tariff_amount,
                    insurer_savings: row.insurer_savings,
                    insurer_remarks: row.insurer_remarks,
                    insurer_amount_actual: row.insurer_amount_actual,
                    irdai_payable_actual: row.irdai_payable_actual
                });
                valuesArray.push(rowGroup);
            });
            categoriesArray.push(categoryGroup);
        });
    }

    async loadPDF(url: string, documentsNameWithLocation: DocumentsNameWithLocation) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/pdfjs/pdf.worker.min.js';
        if (url) {
            const loadingTask = pdfjsLib.getDocument(url);
            this.pdfDoc = await loadingTask.promise;
        }

        if (documentsNameWithLocation && documentsNameWithLocation.anh) {
            const loadingTask = pdfjsLib.getDocument(documentsNameWithLocation.anh);
            this.socFileName = this.extractFileNameFromUrl(documentsNameWithLocation.anh);
            this.socAnhPdfDoc = await loadingTask.promise;
            this.isSocVisible = false;
        } else if (documentsNameWithLocation && documentsNameWithLocation.soc) {
            const loadingTask = pdfjsLib.getDocument(documentsNameWithLocation.soc);
            this.socFileName = this.extractFileNameFromUrl(documentsNameWithLocation.soc);
            this.socAnhPdfDoc = await loadingTask.promise;
            this.isSocVisible = true;
        }

        if (this.pdfDoc) {
            this.totalPages = this.pdfDoc.numPages;
            for (let pageNum = 1; pageNum <= this.pdfDoc.numPages; pageNum++) {
                await this.renderBillSocPage(pageNum, true);
            }
        }

        if (this.socAnhPdfDoc) {
            this.socTotalPages = this.socAnhPdfDoc.numPages;
            for (let pageNum = 1; pageNum <= this.socAnhPdfDoc.numPages; pageNum++) {
                await this.renderBillSocPage(pageNum, false);
            }
        }
    }

    async reRenderPDF(url: string, isSocVisible: boolean) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/pdfjs/pdf.worker.min.js';
        const loadingTask = pdfjsLib.getDocument(url);
        this.socAnhPdfDoc = await loadingTask.promise;
        this.isSocVisible = isSocVisible;

        for (let pageNum = 1; pageNum <= this.pdfDoc.numPages; pageNum++) {
            await this.renderBillSocPage(pageNum, false);
        }
    }

    async renderBillSocPage(pageNumber: number, isBill: boolean) {
        const page = isBill ? await this.pdfDoc.getPage(pageNumber) : await this.socAnhPdfDoc.getPage(pageNumber);
        const viewport = isBill ? page.getViewport({scale: this.scale}) : page.getViewport({scale: this.socScale});

        // Create canvas for this page
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const context = canvas.getContext('2d')!;
        const renderContext = {
            canvasContext: context,
            viewport: viewport,
        };

        // Render the PDF page into the canvas
        await page.render(renderContext).promise;

        // Append canvas to the container
        if (isBill && this.pdfContainer) {
            this.pdfContainer.nativeElement.appendChild(canvas);
        } else if (this.socPdfContainer) {
            this.socPdfContainer.nativeElement.appendChild(canvas);
        }
    }

    private async prepareAnnotationData(tariffDataList: TariffDataResponse[] | null) {
        if (tariffDataList && tariffDataList.length > 0) {
            tariffDataList.forEach(tariffData => {
                this.prepareBillTariffAnnotations(tariffData);
                this.prepareSOCAnnotations(tariffData);
            });
        }
    }

    private prepareBillTariffAnnotations(tariffData: TariffDataResponse) {
        if (tariffData && tariffData.bill_line_item_coordinates
            && tariffData.bill_line_item_coordinates.top && tariffData.bill_line_item_coordinates.bottom
            && tariffData.bill_line_item_coordinates.left && tariffData.bill_line_item_coordinates.right
            && tariffData.bill_line_item_coordinates.page_number) {
            const annotation: Annotation = this.billTariffService.getAnnotationFromCoordinates(tariffData, true,
                this.billWidth, this.billHeight, this.socAnhWidth, this.socAnhHeight);
            this.billAnnotations.push(annotation);
        }
    }

    private prepareSOCAnnotations(tariffData: TariffDataResponse) {
        if (tariffData && tariffData.line_item_coordinates
            && tariffData.line_item_coordinates.top && tariffData.line_item_coordinates.left
            && tariffData.line_item_coordinates.height && tariffData.line_item_coordinates.width) {
            const annotation: Annotation = this.billTariffService.getAnnotationFromCoordinates(tariffData, false,
                this.billWidth, this.billHeight, this.socAnhWidth, this.socAnhHeight);
            this.socAnhAnnotations.push(annotation);
        }
    }

    private async annotateBill() {
        this.billAnnotations.forEach(annotation => {
            this.scrollToAnnotation(annotation, false, true);
        })

        this.socAnhAnnotations.forEach(annotation => {
            this.scrollToAnnotation(annotation, false, false);
        })
    }

    scrollToAnnotation(annotation: Annotation, isScroll: boolean = true, isBill: boolean) {
        const container = isBill ? this.pdfContainer.nativeElement : this.socPdfContainer.nativeElement;

        // Get the canvas of the specified page
        const canvasList = container.children;
        const targetCanvas = canvasList[annotation.pageIndex - 1]; // Since pages are 1-based

        if (targetCanvas) {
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
                const scaledX = annotation.x * this.scale;
                const scaledY = annotation.y * this.scale;
                const scaledWidth = annotation.width * this.scale;
                const scaledHeight = annotation.height * this.scale;
                ctx.fillRect(scaledX, scaledY, scaledWidth, scaledHeight); // Adjust highlight size
            }
        }
    }

    isSocANHDocExist() {
        return this.claimData && this.claimData.documentsNameWithLocation
            && (this.claimData.documentsNameWithLocation.anh || this.claimData.documentsNameWithLocation.soc);
    }

  onDocSelect() {
    if (this.selectedDoc === 'SOC') {
      this.selectedPdfUrl = this.claimData.documentsNameWithLocation.soc;
    } else if (this.selectedDoc === 'ANH') {
      this.selectedPdfUrl = this.claimData.documentsNameWithLocation.anh;
    }
  }

  getDocumentStatus(): string {
    const docs = this.claimData?.documentsNameWithLocation;

    const hasSOC = !!docs?.soc;
    const hasANH = !!docs?.anh;

    if (hasSOC && hasANH) {
      return 'Tariff Document – SOC/ANH';
    } else if (hasSOC) {
      return 'Tariff Document – SOC';
    } else if (hasANH) {
      return 'Tariff Document – ANH';
    } else {
      return 'Tariff Document – (Not available)';
    }
  }


  focusOnBillLineItem(tariffDataResponse: TariffDataResponse, isBill: boolean) {
        if (tariffDataResponse && tariffDataResponse.bill_line_item_coordinates) {
            if (!isBill) {
                if (tariffDataResponse.matched_document === 'soc' && !this.isSocVisible) {
                    this.reRenderPDF(this.claimData.documentsNameWithLocation.soc, true).then(r => r);
                } else if (tariffDataResponse.matched_document === 'anh' && this.isSocVisible) {
                    this.reRenderPDF(this.claimData.documentsNameWithLocation.anh, false).then(r => r);
                }
            }
            if (tariffDataResponse
                && ((tariffDataResponse.bill_line_item_coordinates && tariffDataResponse.bill_line_item_coordinates.top)
                    || (tariffDataResponse.line_item_coordinates && tariffDataResponse.line_item_coordinates.top)
                )) {
                const annotation = this.billTariffService.getAnnotationFromCoordinates(
                    tariffDataResponse,
                    isBill,
                    this.billWidth,
                    this.billHeight,
                    this.socAnhWidth,
                    this.socAnhHeight
                );

                if (annotation && annotation.y !== undefined) {
                    const targetSubject = isBill ? this.billLineItemClickEvent : this.lineItemClickEvent;
                    targetSubject.next({...annotation, isBill}); // ✅ Send to the correct subject
                }
            }
        }
    }


    toggleFullScreen() {
        if (!document.fullscreenElement) {
            if (this.fullscreenDiv.nativeElement.requestFullscreen) {
                this.fullscreenDiv.nativeElement.requestFullscreen();
            } else if ((this.fullscreenDiv.nativeElement as any).mozRequestFullScreen) { // Firefox
                (this.fullscreenDiv.nativeElement as any).mozRequestFullScreen();
            } else if ((this.fullscreenDiv.nativeElement as any).webkitRequestFullscreen) { // Chrome, Safari, Opera
                (this.fullscreenDiv.nativeElement as any).webkitRequestFullscreen();
            } else if ((this.fullscreenDiv.nativeElement as any).msRequestFullscreen) { // IE/Edge
                (this.fullscreenDiv.nativeElement as any).msRequestFullscreen();
            }

            // Add class when entering fullscreen
            this.fullscreenDiv.nativeElement.classList.add('fullscreen-mode');
            this.addTopFixedSoc = true;
        } else {
            this.exitFullScreenMode();
        }
    }

    private exitFullScreenMode() {
        // Exit fullscreen mode
        if (document.exitFullscreen) {
            document.exitFullscreen().then(r => console.log('Exited fullscreen mode'));
        } else if ((document as any).mozCancelFullScreen) { // Firefox
            (document as any).mozCancelFullScreen();
        } else if ((document as any).webkitExitFullscreen) { // Chrome, Safari, Opera
            (document as any).webkitExitFullscreen();
        } else if ((document as any).msExitFullscreen) { // IE/Edge
            (document as any).msExitFullscreen();
        }

        // Remove class when exiting fullscreen
        this.fullscreenDiv.nativeElement.classList.remove('fullscreen-mode');
        this.addTopFixedSoc = false;
    }

    @HostListener('document:keydown', ['$event'])
    onKeydownHandler(event: KeyboardEvent) {
        if (event.key === "Escape") {
            this.exitFullScreenMode();
        }
    }

    // Filtered data based on search query
    onSearchChange(query: string) {
        this.searchQuery$.next(query);
        // Apply filtering when search query changes
        this.filterLineItems();
    }

    // Filter line items based on search query
    filterLineItems() {
        if (!this.searchQuery || this.searchQuery.trim() === '') {
            // If search query is empty, show all line items
            this.resetFilteredLineItems();
            return;
        }

        const query = this.searchQuery.toLowerCase().trim();

        // Create a copy of the form array to work with
        const billLineItemsArray = this.billLineItemsList as FormArray;

        // Loop through each category
        for (let categoryIndex = 0; categoryIndex < billLineItemsArray.length; categoryIndex++) {
            const lineItemsArray = this.getLineItemArray(categoryIndex);

            // Loop through each line item in the category
            for (let lineItemIndex = 0; lineItemIndex < lineItemsArray.length; lineItemIndex++) {
                const lineItem = lineItemsArray.at(lineItemIndex).value;

                // Check if the line item matches the search query
                const isMatch = this.isLineItemMatch(lineItem, query);

                // Get the HTML element for this line item
                const rowElement = document.getElementById('row-' + lineItem.row_id);
                if (rowElement) {
                    // Show or hide the row based on the match
                    rowElement.style.display = isMatch ? '' : 'none';
                }
            }

            // Update the row count display for this category
            this.updateCategoryRowCount(categoryIndex);
        }
    }

    // Check if a line item matches the search query
    private isLineItemMatch(lineItem: any, query: string): boolean {
        // Search in bill line item
        if (lineItem.bill_line_item && lineItem.bill_line_item.toLowerCase().includes(query)) {
            return true;
        }

        // Search in master category
        if (lineItem.master_category && lineItem.master_category.toLowerCase().includes(query)) {
            return true;
        }

        // Search in remarks
        if (lineItem.remarks && lineItem.remarks.toLowerCase().includes(query)) {
            return true;
        }

        // Search in insurer remarks
        if (lineItem.insurer_remarks && lineItem.insurer_remarks.toLowerCase().includes(query)) {
            return true;
        }

        // Search in unit, unit_amount, total_bill_amount, tariff_rate, tariff_amount, savings
        // Convert numbers to strings for searching
        const numericFields = [
            lineItem.unit,
            lineItem.unit_amount,
            lineItem.total_bill_amount,
            lineItem.tariff_rate,
            lineItem.tariff_amount,
            lineItem.savings
        ];

        for (const field of numericFields) {
            if (field !== null && field !== undefined && field.toString().includes(query)) {
                return true;
            }
        }

        return false;
    }

    // Reset filtered line items to show all
    private resetFilteredLineItems() {
        const billLineItemsArray = this.billLineItemsList as FormArray;

        // Loop through each category
        for (let categoryIndex = 0; categoryIndex < billLineItemsArray.length; categoryIndex++) {
            const lineItemsArray = this.getLineItemArray(categoryIndex);

            // Loop through each line item in the category
            for (let lineItemIndex = 0; lineItemIndex < lineItemsArray.length; lineItemIndex++) {
                const lineItem = lineItemsArray.at(lineItemIndex).value;

                // Get the HTML element for this line item
                const rowElement = document.getElementById('row-' + lineItem.row_id);
                if (rowElement) {
                    // Show all rows
                    rowElement.style.display = '';
                }
            }

            // Update the row count display for this category
            this.updateCategoryRowCount(categoryIndex);
        }
    }

    // Update the visible row count for a category
    private updateCategoryRowCount(categoryIndex: number) {
        const lineItemsArray = this.getLineItemArray(categoryIndex);
        let visibleCount = 0;

        // Count visible rows
        for (let lineItemIndex = 0; lineItemIndex < lineItemsArray.length; lineItemIndex++) {
            const lineItem = lineItemsArray.at(lineItemIndex).value;
            const rowElement = document.getElementById('row-' + lineItem.row_id);
            if (rowElement && rowElement.style.display !== 'none') {
                visibleCount++;
            }
        }

        // Update the category container visibility based on visible rows
        const categoryContainer = document.getElementById(`collapseTariff${categoryIndex}`);

        if (categoryContainer) {
            // Find the parent white box container
            const whiteBox = categoryContainer.closest('.whiteBox');

            if (whiteBox) {
                if (visibleCount === 0) {
                    whiteBox.classList.add('d-none');
                } else {
                    whiteBox.classList.remove('d-none');
                }
            }
        }
    }

    toggleCollapse(index: number): void {
        // Check if the index is already in the activeSections array
        const sectionIndex = this.activeSections.indexOf(index);

        // If the section is already open, remove it (close it)
        if (sectionIndex !== -1) {
            this.activeSections.splice(sectionIndex, 1);
        } else {
            // If the section is not open, add it (open it)
            this.activeSections.push(index);
        }
    }

    // Listen to the scroll event on the window
    @HostListener('window:scroll', ['$event'])
    onScroll(event: Event): void {
        const scrollPosition = window.scrollY;
        if (scrollPosition < 500) {
            this.addTopFixedClass = false;
        } else {
            this.addTopFixedClass = true;
        }
        const scrollPositionButtonBox = window.scrollY;
        if (scrollPositionButtonBox < 700) {
            this.bottomBoxFixedClass = false;
        } else {
            this.bottomBoxFixedClass = true;
        }
    }

    selectRow(event: any, row: any): void {
        const checkbox = event.target as HTMLInputElement;
        if (checkbox.checked) {
            this.checkedElem.push(row);
            this.draggedRows.push(row);
            this.draggedRowCount++;
        } else {
            // Remove the row from the checkedElem array
            const elemIndex = this.checkedElem.indexOf(row);
            if (elemIndex > -1) {
                this.checkedElem.splice(elemIndex, 1);
            }

            const index = this.draggedRows.indexOf(row);
            if (index > -1) {
                this.draggedRows.splice(index, 1);
                this.draggedRowCount--;
            }
        }
    }

    deleteSelectedRows(): void {
        if (this.draggedRows.length > 0) {
            this.draggedRows.forEach((row: any) => {
                this.removeLineItem(row);
                this.deletedLineItems.push(row);
            });
            const hasRowsLeft = this.groupedOrderedData.some(category => category.values.length > 0);
            if (this.draggedRows.length <= 1) {
                // Assuming noDataHide is a flag you want to set here
                this.noDataHide = false; // This will hide the no data message if rows are removed
            }

            this.draggedRows = [];
            // Clear checkedElem array to hide delete button
            this.checkedElem = [];
            document.getElementById('delete_button')?.classList.remove('show');
            document.getElementById('deleteBox')?.classList.remove('show');
            this.showSaveTariffBtn = true;
            this.isSaving = false;

            // Apply search filtering after rows are deleted
            setTimeout(() => {
                this.filterLineItems();
            }, 0);
        }
    }

    onDragStart(event: DragEvent, row: TariffDataResponse): void {
        this.isRowDragging = true;
        this.draggedRows.push(row);
        if (this.draggedRows.length > 0
        ) {
            this.draggedRows.forEach((draggedRow: any) => {
                const rowElement = document.getElementById('row-' + draggedRow.row_id);
                if (rowElement) {
                    rowElement.classList.add('dragging');
                }
            });
        }
        if (this.draggedRows.length > 0 || row) {
            document.getElementById('deleteBox')?.classList.add('show');
        } else {
            document.getElementById('deleteBox')?.classList.remove('show');
        }
    }

    onDragEnd(event: DragEvent): void {
        this.draggedRows.forEach((draggedRow: any) => {
            const rowElement = document.getElementById('row-' + draggedRow.row_id);
            if (rowElement) {
                rowElement.classList.remove('dragging');
            }

            this.isRowDragging = false;
        });

        this.draggedRows = [];
        this.draggedRowCount = 0;
        document.getElementById('deleteBox')?.classList.remove('show');
    }

    onDrop(event: DragEvent, targetCategory: string): void {
        event.preventDefault();
        if (this.draggedRows.length > 0
        ) {
            this.draggedRows.forEach(row => {
                this.removeLineItem(row);
                row.master_category = targetCategory;
                row.insurer_remarks = 'Incorrect Master Category Identified';
                this.updateLineItemMetaProperties(row);
                for (const category of this.groupedOrderedData) {
                    const index = category.values.indexOf(row);
                    if (index > -1) {
                        category.values.splice(index, 1);
                        break;
                    }
                }
                row.master_category = targetCategory;
                this.groupedOrderedData.forEach((item) => {
                    if (item.values.length === 0) {
                        this.groupedOrderedData.splice(this.groupedOrderedData.indexOf(item), 1);
                    }
                });
                const targetCategoryData = this.groupedOrderedData.find(c => c.category === targetCategory);
                if (targetCategoryData) {
                    targetCategoryData.values.push(row);
                } else {
                    this.groupedOrderedData.push({category: targetCategory, values: [row]});
                }
            });

            this.draggedRows = [];
            this.draggedRowCount = 0;
            document.getElementById('deleteBox')?.classList.remove('show');
            const targetElement = event.target as HTMLElement;
            targetElement.classList.remove('hover');
            this.showSaveTariffBtn = true;
            this.isRowDragging = false;

            // Apply search filtering after dropping rows
            setTimeout(() => {
                this.filterLineItems();
            }, 0);
        }
    }

    private removeLineItem(row: TariffDataResponse) {
        const categoryIndex = this.getCategoryIndex(row.master_category);
        const lineItemArray = this.getLineItemArray(categoryIndex);
        const rowIndex = lineItemArray.controls
            .findIndex((control) => control.value === row);
        if (rowIndex > -1) {
            lineItemArray.removeAt(rowIndex);
        }
    }

    onDragOver(event: DragEvent, category: string): void {
        event.preventDefault();
        const targetElement = event.target as HTMLElement;
        targetElement.classList.add('hover');
    }

    onDragLeave(event: DragEvent, category: string): void {
        const targetElement = event.target as HTMLElement;
        targetElement.classList.remove('hover');
    }

    async addRowMethod($event: any) {
        $event.preventDefault();
        this.setTariffRowData();
        this.newLineItemRows();

        if (this.groupedOrderedData) {
            let dataFound: boolean = false;
            this.groupedOrderedData.filter((category) => {
                if (category.category === this.tariffRowData.master_category) {
                    dataFound = true;
                    category.values.push(this.tariffRowData);
                }
            });

            if (!dataFound) {
                this.groupedOrderedData.push({
                    category: this.tariffRowData.master_category,
                    values: [this.tariffRowData]
                });
            }

            this.tariffRowData = await this.billTariffService.setAmountComponents(this.tariffRowData);
            // ToDo: We need to move the color code to constant file.
            this.tariffRowData.color = '#ffe4e1';
            // Now we need to add the data in billTariffDataForm
            this.addUpdateLineItemsToForm(this.tariffRowData);
        }

        this.tariffRowData = {} as TariffDataResponse;
        this.resetAddRowForm();
        this.showSaveTariffBtn = true;
        this.isSaving = false;
        // @ts-ignore
        this.closeModal.nativeElement.click();

        // Apply search filtering after adding a new row
        setTimeout(() => {
            this.filterLineItems();
        }, 0);
    }

    resetAddRowForm() {
        this.addRowForm.reset();
        this.addRowForm.patchValue({
            irdaiNonPayable: false
        })
    }

    private setTariffRowData() {
        this.tariffRowData.row_id = ++this.maxRowId;
        this.tariffRowData.bill_line_item = this.addRowForm.get('billLineItem')?.value;
        this.tariffRowData.master_category = this.addRowForm.get('masterCategory')?.value;
        this.tariffRowData.unit = parseInt(this.addRowForm.get('unit')?.value, 10);
        this.tariffRowData.unit_amount = parseInt(this.addRowForm.get('unitAmount')?.value, 10);
        this.tariffRowData.tariff_rate = parseInt(this.addRowForm.get('unitAmount')?.value, 10);
        this.tariffRowData.allowed_units_by_proc_construct = this.tariffRowData.unit;
        this.tariffRowData.irdai_payable = !this.addRowForm.get('irdaiNonPayable')?.value;
        this.tariffRowData.edit_remarks = this.addRowForm.get('changeRemarks')?.value;
        this.tariffRowData.insurer_remarks = this.addRowForm.get('changeRemarks')?.value;
        this.tariffRowData.level2CategoryName = '';
        this.tariffRowData.total_bill_amount = this.tariffRowData.unit * this.tariffRowData.unit_amount;

        const deduction = this.getDeduction(this.tariffRowData);
        this.tariffRowData.tariff_rate_for_additional_room_type = this.tariffRowData.tariff_rate;
        this.tariffRowData.cost_depends_on_room_type = false;
        this.tariffRowData.tariff_amount = this.tariffRowData.unit * this.tariffRowData.tariff_rate;
        this.tariffRowData.tariff_amount_actual = this.tariffRowData.tariff_amount;
        this.tariffRowData.admissible_amount = this.tariffRowData.total_bill_amount - deduction;
        this.tariffRowData.tariff_application_reference_text = this.tariffRowData.bill_line_item.toUpperCase();
        this.tariffRowData.procedure_construct_payable = true;
        this.tariffRowData.procedure_construct_payable_text = "Payable by Procedure Construct";
        this.tariffRowData.color = "#ffffff";
        this.tariffRowData.savings = deduction;
        this.tariffRowData.savingsAfterModification = this.tariffRowData.deduction;
        this.tariffRowData.admissible_amount_without_procedure_construct = this.tariffRowData.tariff_amount; // ToDO: We will handle this later.
        this.tariffRowData.deleted = false;
        this.tariffRowData.isAdded = true;
    }

    getDeduction(tariffRowData: TariffDataResponse) {
        let tariffDifference = Math.max(0, tariffRowData.unit_amount - tariffRowData.tariff_rate);
        let notAllowedUnits = Math.max(0, tariffRowData.unit - tariffRowData.allowed_units_by_proc_construct);
        let irdaiSavings = 0;
        let pcDeduction = 0;
        let tariffSavings = 0;
        if (!tariffRowData.irdai_payable) {
            irdaiSavings = tariffRowData.unit * tariffRowData.unit_amount;
        } else {
            if (notAllowedUnits > 0) {
                pcDeduction = notAllowedUnits * tariffRowData.unit_amount;
            }
            // To calculate the tariff savings
            if (tariffDifference > 0) {
                tariffSavings = tariffDifference * Math.max(0, tariffRowData.unit - notAllowedUnits);
            }
        }
        return irdaiSavings + pcDeduction + tariffSavings;
    }

    newLineItemRows() {
        this.newLineItem.push(this.tariffRowData);
    }

    saveTariff() {
        this.isSaving = true;
        this.saveTariffUpdate.claimNumber = this.claimData.intimationNumber;
        this.saveTariffUpdate.claimDataIdStr = this.claimData.id;
        this.saveTariffUpdate.deletedLineItems = this.deletedLineItems;
        this.saveTariffUpdate.newLineItems = this.newLineItem;
        this.saveTariffUpdate.editedLineItems = this.editedLineItems;
        this.saveTariffUpdate.insurerUserId = '';
        this.loaderService.show('Saving Tariff...');
        this.claimDetailService.saveTariff(this.saveTariffUpdate)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.deletedLineItems = [];
                        this.checkedElem = [];
                        this.loaderService.hide();
                        this.clearForm();
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                        this.loaderService.hide();
                    }
                },
                error: () => {
                    this.loaderService.hide();
                    this.alertService.error("Oops! Something went wrong.", this.alertService.options);
                    this.clearForm();
                },
                complete: () => {
                    this.refreshClaimDataEvent.emit('refresh');
                    this.loaderService.hide();
                }
            });
    }

    clearForm() {
        this.saveTariffUpdate.claimNumber = '';
        this.saveTariffUpdate.deletedLineItems = [];
        this.saveTariffUpdate.newLineItems = [];
        this.saveTariffUpdate.editedLineItems = [];
        this.saveTariffUpdate.insurerUserId = '';
    }

    protected readonly length = length;
    protected readonly parseInt = parseInt;

    ngOnDestroy(): void {
        this.claimData = {} as ClaimDetailsResponse;
    }

    async onIrdaiChange(tariffDataResponse: TariffDataResponse) {
        console.log("checkpoint1- " + JSON.stringify(tariffDataResponse, null, 2));
        tariffDataResponse.irdai_payable = !tariffDataResponse.irdai_payable;
        console.log("checkpoint2 - " + JSON.stringify(tariffDataResponse, null, 2));
        this.onLineItemChange(tariffDataResponse);
    }

    private addElementToEditableLineItems(row: TariffDataResponse) {
        // Check if the line items is a added line item.
        console.log("checkpoint7 - " + JSON.stringify(row, null, 2));
        if (!row.isAdded) {
            // Check if editedLineItems contains the row then replace the row with the new values else add
            const index = this.editedLineItems.findIndex(item => item.row_id === row.row_id);
            if (index > -1) {
                this.editedLineItems[index] = row;
            } else {
                this.editedLineItems.push(row);
            }

            this.onChangeEditableLineItems();
        }
    }

    private onChangeEditableLineItems() {
        // Now check if any row is updated and has error then set the flag to true
        this.isEditedLineItemError = this.editedLineItems.some(item => item.error !== "");
        this.showSaveTariffBtn = this.editedLineItems.length > 0;
        this.isSaving = !(this.editedLineItems.length > 0);
    }


    // Start resizing
    startResizing(event: MouseEvent): void {
        this.isResizing = true;
        this.lastDownX = event.clientX;
        event.preventDefault();
    }

    // Listen for mousemove to resize
    @HostListener('document:mousemove', ['$event'])
    onMouseMove(event: MouseEvent): void {
        if (!this.isResizing)
            return;

        const container = this.el.nativeElement.querySelector('#container');
        const left = this.el.nativeElement.querySelector('#left');
        const right = this.el.nativeElement.querySelector('#right');

        // Calculate the new width of the right side
        const offsetRight = container.offsetWidth - (event.clientX - container.offsetLeft);

        // Update the widths of left and right dynamically
        // Apply smooth resizing using requestAnimationFrame for smoother transitions
        requestAnimationFrame(() => {
            left.style.width = `${container.offsetWidth - offsetRight}px`;
            right.style.width = `${offsetRight}px`;
        });
    }

    // Stop resizing
    @HostListener('document:mouseup', ['$event'])
    onMouseUp(): void {
        this.isResizing = false;
    }

    // Set the left section to full width
    setLeftFullWidth(): void {
        const left = this.el.nativeElement.querySelector('#left');
        const right = this.el.nativeElement.querySelector('#right');
        left.style.width = '95%';
        left.style.right = '';
        right.style.width = '5%';
    }

    // Set both sections to full width (50% each)
    setBothFullWidth(): void {
        const left = this.el.nativeElement.querySelector('#left');
        const right = this.el.nativeElement.querySelector('#right');
        left.style.width = '5%';
        left.style.right = '';
        right.style.width = '95%';
    }

    isEditing: boolean = false; // This will control if the row is being edited
    editingRow: any; // This will hold the row data that is being edited
    editingCategoryIndex: number = -1; // Store the category index of the row being edited
    editingLineItemIndex: number = -1; // Store the line item index of the row being edited

    onEdit(categoryIndex: number, lineItemIndex: number) {
        this.isEditing = true;
        this.editingCategoryIndex = categoryIndex;
        this.editingLineItemIndex = lineItemIndex;
        this.editingRow = this.getLineItemArray(categoryIndex).at(lineItemIndex).value;
        const isInsurerEdited = this.editingRow.isEdited !== undefined && this.editingRow.isEdited !== null;
        // Edit row data
        this.getLineItemArray(categoryIndex).at(lineItemIndex).patchValue({
            insurer_irdai_payable: isInsurerEdited ? this.editingRow.insurer_irdai_payable : this.editingRow.irdai_payable,
            insurer_procedure_construct_payable: isInsurerEdited ? this.editingRow.insurer_procedure_construct_payable
                : this.editingRow.procedure_construct_payable,
            insurer_unit: isInsurerEdited ? this.editingRow.insurer_unit : this.editingRow.unit,
            insurer_unit_amount: isInsurerEdited ? this.editingRow.insurer_unit_amount : this.editingRow.unit_amount,
            insurer_bill_amount: isInsurerEdited ? this.editingRow.insurer_bill_amount : this.editingRow.total_bill_amount,
            insurer_tariff_rate: isInsurerEdited ? this.editingRow.insurer_tariff_rate : this.editingRow.tariff_rate,
            insurer_tariff_amount: isInsurerEdited ? this.editingRow.insurer_tariff_amount : this.editingRow.tariff_amount,
            insurer_savings: isInsurerEdited ? this.editingRow.insurer_savings : this.editingRow.savings,
            insurer_remarks: isInsurerEdited ? this.editingRow.insurer_remarks : this.editingRow.remarks,
        });
    }

    saveEditedLine(categoryIndex: number, lineItemIndex: number) {
        const editedValues = this.getLineItemArray(categoryIndex).at(lineItemIndex).value;
        if (editedValues.insurer_bill_amount > editedValues.total_bill_amount) {
            this.showAlertForInsurer = true;
            this.insurerLineItemAmount = editedValues.insurer_bill_amount;
            this.requestedLineItemAmount = editedValues.total_bill_amount;
            this.categoryIndex = categoryIndex;
            this.lineItemIndex = lineItemIndex;
        } else {
            this.showAlertForInsurer = false;
            this.saveEdit(categoryIndex, lineItemIndex);
        }
    }

    saveEdit(categoryIndex: number, lineItemIndex: number) {
        this.showAlertForInsurer = false;
        const editedValues = this.getLineItemArray(categoryIndex).at(lineItemIndex).value;
        if (this.validateEditedRow(editedValues)) {
            if (this.isLineItemsEdited(editedValues)) {
                editedValues.isEdited = true; // Mark the row as edited
                this.addElementToEditableLineItems(editedValues);
            }
            this.isEditing = false;
            this.editingRow = null;

            // Apply search filtering after editing a row
            setTimeout(() => {
                this.filterLineItems();
            }, 0);
        }
    }

    backBtnClicked($event: MouseEvent) {
        $event.preventDefault();
        this.backBtnPressed.emit('backBtnClicked');
    }

    // Helper to get categories as FormArray
    get billLineItemsList() {
        return this.billTariffDataForm?.get('billLineItemsList') as FormArray;
    }

    // Helper to get values array for a specific category
    getLineItemArray(categoryIndex: number): FormArray {
        return this.billLineItemsList.at(categoryIndex).get('lineItems') as FormArray;
    }

    private validateEditedRow(editedValues: any): boolean {
        try {
            // Check for null or undefined values
            if (editedValues.insurer_unit === null || editedValues.insurer_unit === undefined) {
                this.alertService.error("Unit cannot be empty.", this.alertService.options);
                return false;
            } else if (editedValues.insurer_unit_amount === null || editedValues.insurer_unit_amount === undefined) {
                this.alertService.error("Unit amount cannot be empty.", this.alertService.options);
                return false;
            } else if (editedValues.insurer_bill_amount === null || editedValues.insurer_bill_amount === undefined) {
                this.alertService.error("Bill amount cannot be empty.", this.alertService.options);
                return false;
            } else if (editedValues.insurer_tariff_rate === null || editedValues.insurer_tariff_rate === undefined) {
                this.alertService.error("Tariff rate cannot be empty.", this.alertService.options);
                return false;
            } else if (editedValues.insurer_tariff_amount === null || editedValues.insurer_tariff_amount === undefined) {
                this.alertService.error("Tariff amount cannot be empty.", this.alertService.options);
                return false;
            } else if (editedValues.insurer_savings === null || editedValues.insurer_savings === undefined) {
                this.alertService.error("Savings cannot be empty.", this.alertService.options);
                return false;
            }

            // Check for valid values
            if (editedValues.insurer_unit <= 0) {
                this.alertService.error("Invalid value entered for Unit.", this.alertService.options);
                return false;
            } else if (editedValues.insurer_unit_amount <= 0) {
                this.alertService.error("Invalid unit amount entered", this.alertService.options);
                return false;
            } else if (editedValues.insurer_bill_amount <= 0) {
                this.alertService.error("Bill amount cannot be negative or zero", this.alertService.options);
                return false;
            } else if (Math.abs(parseInt(editedValues.insurer_unit, 10) * parseInt(editedValues.insurer_unit_amount, 10) -
                parseInt(editedValues.insurer_bill_amount, 10)) > 1) { // Allow for small rounding differences
                this.alertService.error("Bill amount should be equal to unit * unit amount", this.alertService.options);
                return false;
            } else if (editedValues.insurer_tariff_rate <= 0) {
                this.alertService.error("Tariff rate cannot be negative or zero", this.alertService.options);
                return false;
            } else if (editedValues.insurer_tariff_amount < 0) {
                this.alertService.error("Tariff amount cannot be negative.", this.alertService.options);
                return false;
            } else if (editedValues.insurer_tariff_rate > editedValues.insurer_unit_amount) {
                this.alertService.error("Tariff rate cannot be greater than unit amount", this.alertService.options);
                return false;
            } else if (editedValues.insurer_irdai_payable &&
                (Math.abs(parseInt(editedValues.insurer_unit, 10) * parseInt(editedValues.insurer_tariff_rate, 10) -
                        parseInt(editedValues.insurer_tariff_amount, 10)) > 1 || // Allow for small rounding differences
                    (parseInt(editedValues.insurer_tariff_amount, 10) > parseInt(editedValues.insurer_bill_amount, 10)))) {
                this.alertService.error("Tariff amount should be equal to unit * tariff rate, max cap to bill amount",
                    this.alertService.options);
                return false;
            } else if (Math.abs(editedValues.insurer_savings - (editedValues.insurer_bill_amount - editedValues.insurer_tariff_amount)) > 1) { // Allow for small rounding differences
                this.alertService.error("Incorrect savings value. Please check once again.",
                    this.alertService.options);
                return false;
            } else if (editedValues.insurer_savings > 0 && (!editedValues.remarks || editedValues.remarks.trim() === '')) {
                this.alertService.error("Please enter the reason for the line item update", this.alertService.options);
                return false;
            } else if (!editedValues.insurer_remarks || editedValues.insurer_remarks.trim() === '') {
                this.alertService.error("Insurer remarks cannot be empty", this.alertService.options);
                return false;
            }

            return true;
        } catch (error) {
            console.error('Error validating edited row:', error);
            this.alertService.error("An error occurred while validating the edited row. Please try again.", this.alertService.options);
            return false;
        }
    }

    private isLineItemsEdited(editedValues: any) {
        return editedValues.insurer_unit !== editedValues.unit
            || editedValues.insurer_unit_amount !== editedValues.unit_amount
            || editedValues.insurer_bill_amount !== editedValues.total_bill_amount
            || editedValues.insurer_tariff_rate !== editedValues.tariff_rate
            || editedValues.insurer_tariff_amount !== editedValues.tariff_amount
            || editedValues.insurer_savings !== editedValues.savings
            || editedValues.insurer_remarks !== editedValues.remarks
            || editedValues.insurer_irdai_payable !== editedValues.irdai_payable;
    }

    updateBillTariffAmount(categoryIndex: number, lineItemIndex: number) {
        const tariffDataResponse = this.getLineItemArray(categoryIndex).at(lineItemIndex).value as TariffDataResponse;
        const isTariffRowValuesValid = this.billTariffService.isTariffRowValuesValid(tariffDataResponse);
        if (isTariffRowValuesValid) {
            this.onLineItemChange(tariffDataResponse).then(r => console.log(r));
        }
    }

    async onLineItemChange(tariffDataResponse: TariffDataResponse) {
        tariffDataResponse = await this.billTariffService.setAmountComponents(tariffDataResponse);
        this.updateLineItemMetaProperties(tariffDataResponse);
    }

    private updateLineItemMetaProperties(tariffDataResponse: TariffDataResponse) {
        this.addUpdateLineItemsToForm(tariffDataResponse);
        this.addElementToEditableLineItems(tariffDataResponse);
    }

    private addUpdateLineItemsToForm(tariffRowData: TariffDataResponse) {
        const categoryIndex = this.getCategoryIndex(tariffRowData.master_category);

        if (categoryIndex !== -1) {
            const lineItemsArray = this.getLineItemArray(categoryIndex);
            const lineItemIndex = lineItemsArray.value
                .findIndex((item: TariffDataResponse) => item.row_id === tariffRowData.row_id);

            if (lineItemIndex !== -1) {
                // Update existing line item
                lineItemsArray.at(lineItemIndex).patchValue(tariffRowData);
            } else {
                // Add new line item
                lineItemsArray.push(this.formBuilder.group(tariffRowData));
            }
        } else {
            // Add new category and line item
            const categoryGroup = this.formBuilder.group({
                category: tariffRowData.master_category,
                lineItems: this.formBuilder.array([this.formBuilder.group(tariffRowData)])
            });

            this.billLineItemsList.push(categoryGroup);
        }
    }

    private getCategoryIndex(masterCategory: string) {
        return this.billLineItemsList.value
            .findIndex((item: {
                    category: string;
                }) => item.category === masterCategory
            );
    }

    cancelEdit() {
        this.showAlertForInsurer = false;
        this.insurerLineItemAmount = 0;
        this.requestedLineItemAmount = 0;
        this.categoryIndex = 0;
        this.lineItemIndex = 0;
    }

    roundAmount(value: number): number {
        if (value == null) return 0;
        return Math.floor(value) + (value % 1 >= 0.5 ? 1 : 0);
    }

    protected readonly Math = Math;

    cancelRowEdit() {
        // Check if we have valid indices
        if (this.editingCategoryIndex >= 0 && this.editingLineItemIndex >= 0 && this.editingRow) {
            // Reset the form values to their original state
            const lineItemArray = this.getLineItemArray(this.editingCategoryIndex);
            if (lineItemArray && lineItemArray.at(this.editingLineItemIndex)) {
                // Make a deep copy of the original values to ensure we're not affected by reference issues
                const originalValues = JSON.parse(JSON.stringify(this.editingRow));

                // Reset to original values
                lineItemArray.at(this.editingLineItemIndex).patchValue({
                    irdai_payable: originalValues.irdai_payable,
                    insurer_irdai_payable: originalValues.insurer_irdai_payable,
                    procedure_construct_payable: originalValues.procedure_construct_payable,
                    insurer_procedure_construct_payable: originalValues.insurer_procedure_construct_payable,
                    unit: originalValues.unit,
                    insurer_unit: originalValues.insurer_unit,
                    unit_amount: originalValues.unit_amount,
                    insurer_unit_amount: originalValues.insurer_unit_amount,
                    total_bill_amount: originalValues.total_bill_amount,
                    insurer_bill_amount: originalValues.insurer_bill_amount,
                    tariff_rate: originalValues.tariff_rate,
                    insurer_tariff_rate: originalValues.insurer_tariff_rate,
                    tariff_amount: originalValues.tariff_amount,
                    insurer_tariff_amount: originalValues.insurer_tariff_amount,
                    savings: originalValues.savings,
                    insurer_savings: originalValues.insurer_savings,
                    remarks: originalValues.remarks,
                    insurer_remarks: originalValues.insurer_remarks
                });
            }
        }

        // Reset editing state
        this.isEditing = false;
        this.editingRow = null;
        this.editingCategoryIndex = -1;
        this.editingLineItemIndex = -1;
    }
}
