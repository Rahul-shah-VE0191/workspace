import {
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
import {MASTER_CATEGORY_LIST} from "../../../../core/constants/data_contants";
import {APP_CONSTANT} from "../../../../core/constants/app-contants";
import {LoaderService} from "../../../../core/services/loader.service";
import {TariffDataResponse} from "../../../../core/models/claimDetails/tariffData-response";
import {DomSanitizer, SafeResourceUrl} from "@angular/platform-browser";
import {FormBuilder, FormControl, Validators} from "@angular/forms";
import {Subject, takeUntil} from "rxjs";
import {SaveTariffUpdate} from "../../../../core/models/claim/saveTariffUpdate";
import {AlertService} from "../../../../core/services/alert.service";
import {ClaimDetailsService} from "../../../../core/services/claim-details.service";
import {PdfannotationService, Annotation} from '../../../../core/services/pdfannotation.service';
import {ClaimDetailsResponse} from "../../../../core/models/claimDetails/claimDetails-response";
import * as pdfjsLib from "pdfjs-dist";
import {PDFDocumentProxy} from "pdfjs-dist";
import {BillTariffService} from "../../../../core/services/bill-tariff.service";
import {LineItemCoordinates} from "../../../../core/models/claimDetails/LineItemCoordinates";
import {SharedService} from '../../../../core/services/shared.service';
import {RestAPIResponse} from "../../../../core/models/response/rest-api-response";

@Component({
    selector: 'app-tariff-old',
    templateUrl: './tariff.component.html',
    styleUrl: './tariff.component.css'
})

export class TariffComponentOld implements OnInit, OnDestroy {
    private ngUnsubscribe = new Subject<void>();
    @ViewChild('closeModal') closeModal: ElementRef | undefined
    @Input() claimData!: ClaimDetailsResponse;
    @Output() refreshClaimDataEvent = new EventEmitter<string>();
    @Output() splitViewEvent = new EventEmitter<string>();
    @ViewChild('pdfIframe', {static: false}) pdfIframe!: ElementRef<HTMLIFrameElement>;

    totalRecords = 100;
    pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
    pageSize = 20;
    tablePagingShowHide = false;
    isSocBoxVisible = false;
    addTopFixedClass: boolean = false;
    bottomBoxFixedClass: boolean = false;
    tariffDataList: TariffDataResponse[] = [];
    groupedData: Map<string, TariffDataResponse[]> = new Map<string, TariffDataResponse[]>();
    groupedOrderedData: { category: string, values: TariffDataResponse[], totalBillAmount: number }[] = [];
    billUrl: SafeResourceUrl | undefined = undefined;
    billUrlClaimDocumentMaster: SafeResourceUrl = '';
    AnnotationBillDocument: SafeResourceUrl | undefined = undefined;
    masterCategoryList = MASTER_CATEGORY_LIST;
    maxRowId: number = 0;
    activeSections: number[] = [0];
    draggedRows: any[] = [];
    addRowForm: any;
    tariffRowData: TariffDataResponse = {} as TariffDataResponse;
    saveTariffUpdate: SaveTariffUpdate = {} as SaveTariffUpdate;
    newLineItem: TariffDataResponse[] = [] as TariffDataResponse[];
    editedLineItems: TariffDataResponse[] = [] as TariffDataResponse[];
    deletedLineItems: TariffDataResponse[] = [] as TariffDataResponse[];
    searchQuery: string = '';
    isSaving = false;
    showSaveTariffBtn = false;
    annotations: Annotation[] = [];
    pdfBytes: ArrayBuffer | undefined;
    iframePdfUrl: string = '';
    show: boolean = true;
    noDataHide: boolean = true;
    isEditedLineItemError: boolean = false;
    @ViewChild('pdfViewer') pdfViewer!: ElementRef;
    filteredDataList: { category: string, values: TariffDataResponse[], totalBillAmount: number }[] = [];

    billWidth: number = APP_CONSTANT.DEFAULT_BILL_WIDTH;
    billHeight: number = APP_CONSTANT.DEFAULT_BILL_HEIGHT;
    socAnhWidth: number = APP_CONSTANT.DEFAULT_BILL_SOC_WIDTH;
    socAnhHeight: number = APP_CONSTANT.DEFAULT_BILL_SOC_HEIGHT;

    /* Bill PDF Variables */
    billFileName: string = '';
    billCurrentScale: number = 1;
    private pdfDoc: PDFDocumentProxy | undefined;
    @ViewChild('pdfContainer', {static: false}) billPdfContainer!: ElementRef;
    billAnnotations: Annotation[] = [];
    /* Bill PDF Variables */

    /* SOC / ANH PDF Variables */
    socAnhFileName: string = '';
    socAnhCurrentScale: number = 1;
    private socAnhPdfDoc: PDFDocumentProxy | undefined;
    @ViewChild('socPdfContainer', {static: false}) socPdfContainer!: ElementRef;
    socAnhAnnotations: Annotation[] = [];
    isSocVisible: boolean = false;
    lineItemClickEvent = new Subject<any>();
    coordinates: any = [];
    socCoordinates: any = [];
    pdfurl: string = '';
    docAvailable: boolean = false;
    socpdfurl: string = ''
    roundAmount!: (value: number) => number;
    irdaiSelection: string = '';
    filterSelected: boolean = false;
    enableChangeButton: boolean = false;
    makeLineItemPayable: boolean = false;
    selectedRows: TariffDataResponse[] = [];
    remarks: string = '';
    toggleView:any;
    /* SOC / ANH PDF Variables */

    constructor(private loaderService: LoaderService, private sanitizer: DomSanitizer, private formBuilder: FormBuilder,
                private claimDetailService: ClaimDetailsService, private alertService: AlertService,
                private pdfAnnotationService: PdfannotationService, private billTariffService: BillTariffService, public sharedservice: SharedService) {
    }

    ngOnInit(): void {
        this.roundAmount = this.sharedservice.roundAmount;
        this.getCoordinates();
        if (this.claimData && this.claimData?.billS3Url && this.claimData?.billDocAvailable) {
            this.pdfurl = (this.claimData.billS3Url);
            this.docAvailable = (this.claimData.billDocAvailable);
        }

        if (this.claimData && this.claimData.documentsNameWithLocation?.soc) {
            this.socpdfurl = this.claimData.documentsNameWithLocation.soc;
        } else if (this.claimData && this.claimData.documentsNameWithLocation?.anh) {
            this.socpdfurl = this.claimData.documentsNameWithLocation.anh;
        }

        this.addRowForm = this.formBuilder.group({
            masterCategory: new FormControl('', [Validators.required]),
            billLineItem: new FormControl('', [Validators.required]),
            unit: new FormControl(0, [Validators.required, Validators.pattern('[1-9][0-9]*')]),
            unitAmount: new FormControl(0, [Validators.required, Validators.pattern('[1-9][0-9]*')]),
            tariffRate: new FormControl(0, [Validators.required, Validators.pattern('[1-9][0-9]*')]),
            irdaiNonPayable: new FormControl(false, [Validators.required]),
            remarks: new FormControl('', [Validators.required])
        });

        if (this.claimData) {
            this.populateBillTariffData();
        }

     const listViewType = localStorage.getItem("saveToggleView");    
        this.sharedservice.saveToggle = this.sharedservice.toBoolean(listViewType);
    }

    getCoordinates() {
        this.coordinates = (this.claimData?.tariffData || [])
            .map(item => item?.bill_line_item_coordinates)
            .filter(coord => coord && coord.top != null && coord.bottom != null && coord.left != null && coord.right != null && coord.page_number != null);

        this.socCoordinates = (this.claimData?.tariffData || [])
            .map(item => {
                const coords = item.line_item_coordinates || {};
                return {

                    left: coords.left,
                    top: coords.top,
                    width: coords.width,
                    height: coords.height,
                    page_number: Number(item.page_number)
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

    private populateBillTariffData() {
        this.tariffDataList = this.claimData.tariffData as TariffDataResponse[];
        if (this.tariffDataList && this.tariffDataList.length > 0) {
            this.maxRowId = Math.max(...this.tariffDataList.map(item => item.row_id));
        }

        this.groupedOrderedData = this.getOrderedLineItems();
        this.filteredDataList = this.groupedOrderedData;
    }

    async renderBillSocPage(pageNumber: number, isBill: boolean) {
        const page = isBill ? await this.pdfDoc?.getPage(pageNumber)
            : await this.socAnhPdfDoc?.getPage(pageNumber);

        if (page) {
            const viewport = isBill ? page.getViewport({scale: this.billCurrentScale})
                : page.getViewport({scale: this.socAnhCurrentScale});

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
            if (isBill && this.billPdfContainer) {
                this.billPdfContainer.nativeElement.appendChild(canvas);
            } else if (this.socPdfContainer) {
                this.socPdfContainer.nativeElement.appendChild(canvas);
            }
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
        const container = isBill ? this.billPdfContainer.nativeElement : this.socPdfContainer.nativeElement;

        if (!annotation.pageIndex) return;

        // Get the canvas of the specified page
        const canvasList = container.children;
        const targetCanvas = canvasList[annotation.pageIndex - 1]; // Since pages are 1-based

        if (targetCanvas) {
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

            const scale = isBill ? this.billCurrentScale : this.socAnhCurrentScale;
            if (!isScroll) {
                // Draw highlight
                const ctx = targetCanvas.getContext('2d')!;
                ctx.fillStyle = APP_CONSTANT.ANNOTATION_DEFAULT_COLOR_CODE; // Yellow semi-transparent
                const scaledX = annotation.x * scale;
                const scaledY = annotation.y * scale;
                const scaledWidth = annotation.width * scale;
                const scaledHeight = annotation.height * scale;
                ctx.fillRect(scaledX, scaledY, scaledWidth, scaledHeight); // Adjust highlight size
            }
        }
    }

    async focusOnBillLineItem(tariffDataResponse: TariffDataResponse, isBill: boolean) {

        // Now if the clicked item is SOC / ANH bill item then we need to do some extra activity.
        if (!isBill) {
            this.isSocBoxVisible = true;
            // Add delay of 500ms so that left animation complete and element scroll to the required element
            await new Promise(resolve => setTimeout(resolve, 500));
            if (tariffDataResponse.matched_document === 'soc' && !this.isSocVisible) {
                await this.reRenderPDF(this.claimData.documentsNameWithLocation.soc, true)
                    .then(r => r);
            } else if (tariffDataResponse.matched_document === 'anh' && this.isSocVisible) {
                await this.reRenderPDF(this.claimData.documentsNameWithLocation.anh, false)
                    .then(r => r);
            }
        } else {
            this.closeSocBox();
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
                this.lineItemClickEvent.next(annotation); // This triggers PDF component scroll
            }
        }
    }


    async reRenderPDF(url: string, isSocVisible: boolean) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/pdfjs/pdf.worker.min.js';
        const loadingTask = pdfjsLib.getDocument(url);
        this.socAnhPdfDoc = await loadingTask.promise;
        this.isSocVisible = isSocVisible;

        for (let pageNum = 1; pageNum <= this.socAnhPdfDoc.numPages; pageNum++) {
            await this.renderBillSocPage(pageNum, false);
        }
    }

    isInsurerTariffRate(row: TariffDataResponse) {
        return row.insurer_tariff_rate != null;
    }

    getTariffRate(row: TariffDataResponse) {
        return (row.insurer_tariff_rate != null
            ? row.insurer_tariff_rate : row.tariff_rate);
        // return (row.insurer_tariff_rate != null
        //     ? row.insurer_tariff_rate : row.tariff_rate).toLocaleString('en-IN');
    }

    getTariffAmount(row: TariffDataResponse) {
        return (row.insurer_tariff_amount != null ? row.insurer_tariff_amount : row.tariff_amount);
        // (row.insurer_tariff_amount != null ? row.insurer_tariff_amount : row.tariff_amount).toLocaleString('en-IN');
    }

    getSavings(row: TariffDataResponse) {
        return (row.insurer_savings != null ? row.insurer_savings : row.savings);
        // return (row.insurer_savings != null ? row.insurer_savings : row.savings).toLocaleString('en-IN');
    }

    protected readonly Math = Math;

    getOrderedLineItems(): { category: string, values: TariffDataResponse[], totalBillAmount: number }[] {
        // Populate groupedData
        this.tariffDataList?.forEach((item: TariffDataResponse) => {
            const category = item.master_category;
            if (!this.groupedData.has(category)) {
                this.groupedData.set(category, []);
            }
            item.insurer_unit_actual = item.insurer_unit;
            item.insurer_amount_actual = item.insurer_amount;
            item.irdai_payable_actual = item.irdai_payable;
            const insurerPerUnitAmtCalculated: number = item.insurer_amount / item.insurer_unit;
            item.insurer_per_unit_tariff = isNaN(insurerPerUnitAmtCalculated) ? 0 : insurerPerUnitAmtCalculated;
            this.groupedData.get(category)?.push(item);

        });

        const predefinedOrder = [
            'Room Rent',
            'Room & Nursing Charges',
            'Doctor Fees',
            'Investigation Charges',
            'Medicines & Consumables'
        ];

        const groupedDataOrdered: { category: string, values: TariffDataResponse[], totalBillAmount: number }[] = [];

        // Now we need to sort the groupedData based on the predefinedOrder
        predefinedOrder.forEach((category) => {
            if (this.groupedData.has(category)) {
                // Calculate the totalBillAmount for the category
                const values = this.groupedData.get(category) || [];
                const totalBillAmount = values.reduce((sum, item) => sum + (item.total_bill_amount || 0), 0);

                // Push to groupedDataOrdered with totalBillAmount
                groupedDataOrdered.push({category, values, totalBillAmount});

                // Remove the category after processing
                this.groupedData.delete(category);
            }
        });

        this.groupedData.forEach((data, category) => {
            // Calculate the totalBillAmount for the remaining categories
            const totalBillAmount = data.reduce((sum, item) => sum + (item.total_bill_amount || 0), 0);

            // Push the remaining categories with totalBillAmount
            groupedDataOrdered.push({category, values: data, totalBillAmount});

        });

        return groupedDataOrdered;
    }

    bypassAndSanitize(url: string): SafeResourceUrl {
        return this.sanitizer.bypassSecurityTrustResourceUrl(url);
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
        if (scrollPosition < 200) {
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

    closeSocBox() {
        this.isSocBoxVisible = false;
    }

    addRowMethod($event: any) {
        $event.preventDefault();
        this.setTariffRowData();
        this.newLineItemRows();

        // ToDo : we need to add the validation on the input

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
                    values: [this.tariffRowData],
                    totalBillAmount: 0

                });
            }
        }

        this.tariffRowData = {} as TariffDataResponse;
        this.resetAddRowForm();
        this.showSaveTariffBtn = true;
        this.isSaving = false;
        // @ts-ignore
        this.closeModal.nativeElement.click()
    }

    onMasterCategoryChange(value: string) {

    }

    resetAddRowForm() {
        // this.addRowForm.reset();
        this.addRowForm.reset({
            masterCategory: '',
            billLineItem: '',
            unit: '',
            unitAmount: '',
            tariffRate: '',
            allowedNumberOfUnitsByProcedure: '',
            irdaiNonPayable: false,
            remarks: ''
        });
    }

    private setTariffRowData() {
        this.tariffRowData.row_id = ++this.maxRowId;
        this.tariffRowData.bill_line_item = this.addRowForm.get('billLineItem')?.value;
        this.tariffRowData.master_category = this.addRowForm.get('masterCategory')?.value;
        this.tariffRowData.unit = parseInt(this.addRowForm.get('unit')?.value, 10);
        this.tariffRowData.unit_amount = parseInt(this.addRowForm.get('unitAmount')?.value, 10);
        this.tariffRowData.tariff_rate = parseInt(this.addRowForm.get('tariffRate')?.value, 10);
        this.tariffRowData.allowed_units_by_proc_construct = parseInt(this.addRowForm.get('allowedNumberOfUnitsByProcedure')?.value, 10);
        this.tariffRowData.irdai_payable = !this.addRowForm.get('irdaiNonPayable')?.value;
        this.tariffRowData.remarks = this.addRowForm.get('remarks')?.value;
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

    protected readonly length = length;
    protected readonly parseInt = parseInt;

    ngOnDestroy(): void {
        this.claimData = {} as ClaimDetailsResponse;
    }

    selectAllItems: boolean = false;

    onSelectAllChange(): void {
        this.selectedRows = [];
        if (this.selectAllItems && this.filteredDataList && this.filteredDataList.length > 0) {
            this.filteredDataList.forEach(group => {
                if (group.values && group.values.length > 0) {
                    group.values.forEach(row => {
                        if (!this.selectedRows.some(item => item.row_id === row.row_id)) {
                            this.selectedRows.push(row);
                        }
                    });
                }
            });
            console.log('Select All checked - Selected rows:', this.selectedRows);
        } else {
            console.log('Select All unchecked - Selected rows cleared:', this.selectedRows);
        }

        this.enableChangeButton = this.selectedRows.length > 0;
    }


    searchData($event: Event) {
        $event.preventDefault();
        if (!this.searchQuery.trim()) {
            this.filteredDataList = this.groupedOrderedData;
        }

        this.filteredDataList = this.groupedOrderedData.map(group => ({
            ...group,
            values: group.values.filter(lineItem =>
                lineItem.bill_line_item.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                lineItem.unit_amount.toString().includes(this.searchQuery) ||
                lineItem.tariff_rate.toString().includes(this.searchQuery) ||
                lineItem.tariff_amount.toString().includes(this.searchQuery)
            )
        }));
    }

    onIrdaiSelectionChange(event: Event) {
        // Clear selections and hide action button whenever filter changes
        this.selectedRows = [];
        this.selectAllItems = false;
        this.enableChangeButton = false;
        if (this.irdaiSelection === 'payable') {
            this.updateAllIrdaiStatus(true);
            this.filterSelected = true;
            this.makeLineItemPayable = false;
            this.expandAllAccordions();
            console.log(this.selectedRows);
        } else if (this.irdaiSelection === 'non-payable') {
            this.updateAllIrdaiStatus(false);
            this.filterSelected = true;
            this.makeLineItemPayable = true;
            this.expandAllAccordions();
            console.log(this.selectedRows);
        } else if (this.irdaiSelection === 'clear') {
            this.filteredDataList = this.groupedOrderedData;
            this.filterSelected = false;
            this.enableChangeButton = false;
            this.selectedRows = [];
            this.selectAllItems = false;
            this.activeSections = [0];
            console.log(this.selectedRows);
        }
    }

    updateAllIrdaiStatus(payableStatus: boolean) {
        // $event.preventDefault();
        if (!this.searchQuery.trim()) {
            this.filteredDataList = this.groupedOrderedData;
        }

        this.filteredDataList = this.groupedOrderedData.map(group => ({
            ...group,
            values: group.values.filter(lineItem =>
                lineItem.irdai_payable === payableStatus
            )
        }));
    }

    getValidAnnotations(): Annotation[] {
        return this.annotations.filter((annotation) => {
            return (
                annotation.x !== undefined &&
                annotation.y !== undefined &&
                annotation.width !== undefined &&
                annotation.height !== undefined
                // annotation.pageHeight !== undefined &&
                // annotation.pageWidth !== undefined

            );
        });
    }

    billitem(index: any) {
        this.closeSocBox();
        this.focusOnAnnotation(index.bill_line_item_coordinates.page_number);
        const pagenumber = index.bill_line_item_coordinates.page_number;
        this.pdfLoad(this.claimData.billS3Url, pagenumber)


        if (this.pdfViewer) {
            const pdfUrl = this.claimData.billS3Url + "#page=" + index.bill_line_item_coordinates.page_number;
            this.pdfViewer.nativeElement.src = pdfUrl;
            this.pdfLoad(this.pdfViewer.nativeElement.src, pagenumber)
        }
    }

    async pdfLoad(url: string, index: number): Promise<void> {
        try {
            if (url !== this.iframePdfUrl) {
                this.iframePdfUrl = url;
                if (!(await this.fetchPdfData())) return;
            }

            const highlightAnnotations = this.getValidAnnotations();
            const annotatedBytes = await this.annotatePdf(highlightAnnotations, index);

            if (!annotatedBytes) {
                if (this.claimData.billS3Url) {
                    this.billUrl = this.bypassAndSanitize(this.claimData.billS3Url)
                }
                console.error('Error generating annotated PDF');
                return;
            }

            this.displayPdf(annotatedBytes, url, index);
        } catch (error) {
            console.error('Error loading or annotating PDF:', error);
        }
    }

    async annotatePdf(highlightAnnotations: Annotation[], index: number): Promise<Uint8Array | null> {
        try {
            if (highlightAnnotations.length === 0) {
                this.show = false;
                if (this.show === false) {
                    if (this.claimData.billS3Url === null || this.claimData.billS3Url === undefined) {
                        this.billUrlClaimDocumentMaster = this.bypassAndSanitize(this.claimData.claimDocumentMaster[0].preSignedUrl);

                    }
                }
                return null;
            }

            const annotatedBytes = await this.pdfAnnotationService.annotatePdf(
                new Uint8Array(this.pdfBytes ? this.pdfBytes : new ArrayBuffer(0)),
                highlightAnnotations
            );

            if (!annotatedBytes || annotatedBytes.byteLength === 0) {
                return null;
            }

            this.displayPdf(annotatedBytes, this.iframePdfUrl, index);
            return annotatedBytes;
        } catch (error) {
            console.error('Error annotating PDF:', error);
            return null;
        }
    }

    async fetchPdfData(): Promise<boolean> {
        try {
            const response = await fetch(this.iframePdfUrl);

            if (!response.ok) {
                console.error('Failed to fetch PDF:', response.status, response.statusText);
                return false;
            }

            this.pdfBytes = await response.arrayBuffer();
            if (!this.pdfBytes || this.pdfBytes.byteLength === 0) {
                console.error('PDF data is empty or invalid');
                return false;
            }
            return true;
        } catch (error) {
            console.error('Error fetching PDF data:', error);
            return false;
        }
    }


 toggleViewLayout( type:any) {
       this.sharedservice.saveToggle = type;
       localStorage.setItem("saveToggleView", type.toString());
    }

    displayPdf(annotatedBytes: Uint8Array | null, url: string, index: number): void {
        const pdfUrl :any= annotatedBytes
            ? URL.createObjectURL(new Blob([annotatedBytes], {type: 'application/pdf'}))
            : url;
        if (index > 0) {

            this.AnnotationBillDocument = this.sanitizer.bypassSecurityTrustResourceUrl(`${pdfUrl}#page=${index}`);
        } else {
            const index = this.annotations[0].pageIndex + 1
            this.AnnotationBillDocument = this.sanitizer.bypassSecurityTrustResourceUrl(`${pdfUrl}#page=${index}`);

        }
    }

    checkTariffLineItemCoordinates(line_item_coordinates: LineItemCoordinates) {
        return line_item_coordinates && line_item_coordinates.top && line_item_coordinates.height
            && line_item_coordinates.width && line_item_coordinates.left;
    }

    private addElementToEditableLineItems(row: TariffDataResponse) {
        // Check if the line items is a added line item.
        // console.log("checkpoint7 - " + JSON.stringify(row, null, 2));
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

    focusOnAnnotation(selectedPageIndex: number | null): void {
        if (selectedPageIndex === null) return;

        setTimeout(() => {
            const iframeElement = this.show ? document.getElementById('newiframe') : document.querySelector('.iframeurlrest');
            if (!iframeElement || !(iframeElement instanceof HTMLIFrameElement)) return;

            const iframe = iframeElement;
            if (!iframe.contentWindow) return;

            try {
                const iframeDocument = iframe.contentDocument || iframe.contentWindow.document;
                if (!iframeDocument) {
                    console.warn("Could not access the iframe document.");
                    return;
                }
                const annotationElement = document.querySelector(`#newiframe`);

                if (annotationElement) {
                    annotationElement.scrollIntoView({behavior: 'smooth', block: 'end'});
                    const annotationPosition = annotationElement.getBoundingClientRect();
                    const iframePosition = iframe.getBoundingClientRect();
                    if (annotationPosition.top < iframePosition.top) {
                        iframe.contentWindow.scrollTo({
                            top: iframePosition.top - (iframe.contentWindow.innerHeight * 0.5),
                            behavior: 'smooth'
                        });
                    } else if (annotationPosition.bottom > iframePosition.bottom) {
                        iframe.contentWindow.scrollTo({
                            top: iframePosition.top + (iframe.contentWindow.innerHeight * 0.5),
                            behavior: 'smooth'
                        });
                    }
                    annotationElement.scrollIntoView({behavior: 'smooth', block: 'start'});
                    (annotationElement as HTMLElement).focus();
                } else {
                    console.warn("No annotation found for the selected page.");
                }
            } catch (error) {
                console.error('Error focusing on annotation:', error);
            }
        }, 1000);
    }


    private onChangeEditableLineItems() {
        // Now check if any row is updated and has error then set the flag to true
        this.isEditedLineItemError = this.editedLineItems.some(item => item.error !== "");
        this.showSaveTariffBtn = this.editedLineItems.length > 0;
        this.isSaving = !(this.editedLineItems.length > 0);
    }

    fireSplitViewEvent() {
        this.splitViewEvent.emit('split-view');
    }

    protected readonly isFinite = isFinite;

    selectRow($event: Event, row: TariffDataResponse) {
        // Add the row to selected rows if checked, remove if unchecked
        const checkbox = $event.target as HTMLInputElement;
        if (checkbox.checked) {
            this.selectedRows = this.selectedRows || [];
            if (!this.selectedRows.some(item => item.row_id === row.row_id)) {
                this.selectedRows.push(row);
                console.log('Row selected:', row.row_id, 'Selected rows:', this.selectedRows);
            }
        } else {
            const beforeLength = this.selectedRows.length;
            this.selectedRows = this.selectedRows.filter(item => item.row_id !== row.row_id);
            if (this.selectAllItems) {
                this.selectAllItems = false;
                console.log('Row unchecked - Select All unchecked');
            }
            console.log('Row unselected:', row.row_id, 'Removed from selected rows:', beforeLength > this.selectedRows.length, 'Selected rows:', this.selectedRows);
        }
        this.enableChangeButton = this.selectedRows && this.selectedRows.length > 0;
    }

    changeItemPayableStatus() {
        if (!this.selectedRows || this.selectedRows.length === 0) return;
        this.remarks = '';
        const modalElement = document.getElementById('addInsurerRemarksModal');
        if (modalElement) {
            modalElement.style.display = 'block';
        }
    }

    isRowSelected(row: TariffDataResponse): boolean {
        return this.selectedRows && this.selectedRows.some(item => item.row_id === row.row_id);
    }

    closeInsurerRemarksModal() {
        const modalElement = document.getElementById('addInsurerRemarksModal');
        if (modalElement) {
            modalElement.style.display = 'none';
        }
    }


    async saveRemarksAndChangeStatus() {
        await this.saveRemarks();
    }

    async saveRemarks() {
        if (!this.remarks.trim()) return;
        for (const row of this.selectedRows) {
            row.insurer_remarks = this.remarks;
            await this.onIrdaiChange(row);
        }

        // console.log('All line items updated with remarks:', this.remarks);
        this.alertService.success(
            `Successfully moved ${this.selectedRows.length} item(s) to ${this.makeLineItemPayable ? 'payable' : 'non-payable'}`,
            this.alertService.options
        );
        this.closeInsurerRemarksModal();
        // console.log(this.editedLineItems);
        // console.log(this.selectedRows);
        if (this.editedLineItems.length > 0) {
            this.saveTariff();
        }
    }

    async onIrdaiChange(tariffDataResponse: TariffDataResponse) {
        // console.log("checkpoint1- " + JSON.stringify(tariffDataResponse, null, 2));
        tariffDataResponse.irdai_payable = !tariffDataResponse.irdai_payable;
        // console.log("checkpoint2 - " + JSON.stringify(tariffDataResponse, null, 2));
        await this.onLineItemChange(tariffDataResponse);
    }

    async onLineItemChange(tariffDataResponse: TariffDataResponse) {
        // console.log("checkpoint3 - " + JSON.stringify(tariffDataResponse, null, 2));
        tariffDataResponse = await this.billTariffService.setAmountComponents(tariffDataResponse);
        this.updateLineItemMetaProperties(tariffDataResponse);
    }

    private updateLineItemMetaProperties(tariffDataResponse: TariffDataResponse) {
        // console.log("checkpoint5 - " + JSON.stringify(tariffDataResponse, null, 2));
        this.addElementToEditableLineItems(tariffDataResponse);
    }


    saveTariff() {
        // this.isSaving = true;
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
                        this.loaderService.hide();
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                        this.loaderService.hide();
                    }
                },
                error: () => {
                    this.loaderService.hide();
                    this.alertService.error("Oops! Something went wrong.", this.alertService.options);
                },
                complete: () => {
                    this.refreshClaimDataEvent.emit('refresh');
                    this.resetSelectionUI();
                    this.loaderService.hide();
                }
            });
    }

    private resetSelectionUI() {
        this.enableChangeButton = false;
        this.selectAllItems = false;
        this.selectedRows = [];
        this.filterSelected = false;
    }

    private expandAllAccordions() {
        this.activeSections = this.filteredDataList.map((_, index) => index);
    }
}
