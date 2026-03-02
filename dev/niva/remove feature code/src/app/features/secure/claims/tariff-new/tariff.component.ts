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
    QueryList,
    ViewChild,
    ViewChildren,
} from "@angular/core";
import { INSURER_REMARKS_LIST, MASTER_CATEGORY_LIST } from "../../../../core/constants/data_contants";
import { APP_CONSTANT } from "../../../../core/constants/app-contants";
import { LoaderService } from "../../../../core/services/loader.service";
import { TariffDataResponse } from "../../../../core/models/claimDetails/tariffData-response";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { FormBuilder, FormControl, Validators } from "@angular/forms";
import { Subject, takeUntil } from "rxjs";
import { RestAPIResponse } from "../../../../core/models/response/rest-api-response";
import { SaveTariffUpdate } from "../../../../core/models/claim/saveTariffUpdate";
import { AlertService } from "../../../../core/services/alert.service";
import { ClaimDetailsService } from "../../../../core/services/claim-details.service";
import { Annotation, PdfannotationService, } from "../../../../core/services/pdfannotation.service";
import { ClaimDetailsResponse } from "../../../../core/models/claimDetails/claimDetails-response";
import { DocumentsNameWithLocation } from "../../../../core/models/claimDetails/DocumentsNameWithLocation";
import * as pdfjsLib from "pdfjs-dist";
import { PDFDocumentProxy } from "pdfjs-dist";
import { BillTariffService } from "../../../../core/services/bill-tariff.service";
import { LineItemCoordinates } from "../../../../core/models/claimDetails/LineItemCoordinates";
import { SharedService } from "../../../../core/services/shared.service";
import { DataService } from "../../../../core/services/claimDetails-Service";
import { ShareClaimdataService } from "../../../../core/services/claim/share-claimdata.service";
import { EditableTableComponent } from "../../../../shared/component/editable-table/editable-table.component";
import { AuthService } from "../../../../core/services/auth.service";

@Component({
    selector: "app-tariff-new",
    templateUrl: "./tariff.component.html",
    styleUrl: "./tariff.component.css",
})
export class TariffComponentNew implements OnInit, AfterViewInit, OnDestroy {
    @ViewChild('scrollDiv') scrollDiv!: ElementRef;
    private scrollKey = 'your-div-scroll';
    private ngUnsubscribe = new Subject<void>();
    @ViewChild("closeModal") closeModal: ElementRef | undefined;
    @Input() claimData!: ClaimDetailsResponse;
    @Output() refreshClaimDataEvent = new EventEmitter<string>();
    @Output() splitViewEvent = new EventEmitter<string>();
    @Output() updateClaimTariff = new EventEmitter<any>();
    @ViewChild("pdfIframe", { static: false })
    pdfIframe!: ElementRef<HTMLIFrameElement>;
    APP_CONSTANT = APP_CONSTANT;
    totalRecords = 100;
    pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
    pageSize = 20;
    tablePagingShowHide = false;
    isSocBoxVisible = false;
    addTopFixedClass: boolean = false;
    bottomBoxFixedClass: boolean = false;
    tariffDataList: TariffDataResponse[] = [];
    @ViewChild('addTariffBtn') addTariffBtn!: ElementRef<HTMLButtonElement>;
    groupedData: Map<string, TariffDataResponse[]> = new Map<
        string,
        TariffDataResponse[]
    >();
    groupedOrderedData: {
        category: string;
        values: TariffDataResponse[];
        totalBillAmount: number;
    }[] = [];
    billUrl: SafeResourceUrl | undefined = undefined;
    billUrlClaimDocumentMaster: SafeResourceUrl = "";
    AnnotationBillDocument: SafeResourceUrl | undefined = undefined;
    masterCategoryList = MASTER_CATEGORY_LIST;
    remarksList = INSURER_REMARKS_LIST;
    maxRowId: number = 0;
    activeSections: number[] = [0];
    activeSectionsOther: number[] = [];
    draggedRows: any[] = [];
    addRowForm: any;
    tariffRowData: TariffDataResponse = {} as TariffDataResponse;
    saveTariffUpdate: SaveTariffUpdate = {} as SaveTariffUpdate;
    newLineItem: TariffDataResponse[] = [] as TariffDataResponse[];
    editedLineItems: TariffDataResponse[] = [] as TariffDataResponse[];
    deletedLineItems: TariffDataResponse[] = [] as TariffDataResponse[];
    searchQuery: string = "";
    isSaving = false;
    showSaveTariffBtn: boolean = false;
    annotations: Annotation[] = [];
    pdfBytes: ArrayBuffer | undefined;
    iframePdfUrl: string = "";
    show: boolean = true;
    noDataHide: boolean = true;
    isEditedLineItemError: boolean = false;
    @ViewChild("pdfViewer") pdfViewer!: ElementRef;
    filteredDataList: {
        category: string;
        values: TariffDataResponse[];
        totalBillAmount: number;
        index?: any;
    }[] = [];
    selectedTabDoc: string = 'Bill'
    billWidth: number = APP_CONSTANT.DEFAULT_BILL_WIDTH;
    billHeight: number = APP_CONSTANT.DEFAULT_BILL_HEIGHT;
    socAnhWidth: number = APP_CONSTANT.DEFAULT_BILL_SOC_WIDTH;
    socAnhHeight: number = APP_CONSTANT.DEFAULT_BILL_SOC_HEIGHT;
    multipleCategorySelected: any[] = [];
    /* Bill PDF Variables */
    billFileName: string = "";
    billZoomBtnDisable: boolean = false;
    billCurrentScale: number = 1;
    billTotalPages = 1;
    private pdfDoc: PDFDocumentProxy | undefined;
    @ViewChild("pdfContainer", { static: false }) billPdfContainer!: ElementRef;
    billAnnotations: Annotation[] = [];
    /* Bill PDF Variables */

    /* SOC / ANH PDF Variables */
    socAnhFileName: string = "";
    socAnhZoomBtnDisable: boolean = false;
    socAnhCurrentScale: number = 1;
    socAnhTotalPages = 1;
    private socAnhPdfDoc: PDFDocumentProxy | undefined;
    @ViewChild("socPdfContainer", { static: false }) socPdfContainer!: ElementRef;
    socAnhAnnotations: Annotation[] = [];
    isSocVisible: boolean = false;
    lineItemClickEvent = new Subject<any>();
    coordinates: any = [];
    socCoordinates: any = [];
    pdfurl: string = "";
    docAvailable: boolean = false;
    socpdfurl: string = "";
    roundAmount!: (value: number) => number;
    toggleView: boolean = false;
    /* SOC / ANH PDF Variables */
    otherFilterData: any = [];

    savingfiltered: any = [];
    reassignementactive = false;
    medicalactive: any;
    irdaiactive: any;
    updatedEditedLineItems: any = [];
    mergeValueUpdated: any;
    buttons: any;
    itemCategory: { name: string; color: string }[] = [];
    activeItems: any;
    dragCatgorySelected: any;
    @ViewChildren("editableRefA") editableA!: QueryList<EditableTableComponent>;
    @ViewChildren("editableRefB") editableB!: QueryList<EditableTableComponent>;
    editRow: any = [];
    isShowConfirm: boolean = false;
    modalConfig: any = {
        title: "Delete Line Item",
        message: `Are you sure you want to delete the selected line item?`,
        confirmText: "Yes, Delete",
        cancelText: "No, Cancel",
        type: "warning",
        showCancelButton: true,
        showConfirmButton: true,
        closeOnConfirm: true,
        closeOnCancel: true,
    };
    leftWidth = 500; // initial value
    isFullPdfMode: boolean = false;
    isRestPdfMode: boolean = true;

    constructor(
        private loaderService: LoaderService,
        private sanitizer: DomSanitizer,
        private formBuilder: FormBuilder,
        private claimDetailService: ClaimDetailsService,
        private alertService: AlertService,
        private pdfAnnotationService: PdfannotationService,
        private billTariffService: BillTariffService,
        private sharedservice: SharedService,
        public shareClaimdataService: ShareClaimdataService,
        public authService: AuthService,
        private el: ElementRef<HTMLElement>,
        public dataService: DataService,
    ) {

        this.itemCategory = this.masterCategoryList.map((n: any) => ({
            name: n,
            color: this.randomLightColor(),
        }));
    }

    ngOnInit(): void {
        this.roundAmount = this.sharedservice.roundAmount;
        this.getCoordinates();
        if (this.claimData && this.claimData?.billS3Url && this.claimData?.billDocAvailable) {
            this.pdfurl = this.claimData.billS3Url;
            this.docAvailable = (this.claimData.billDocAvailable);
        }

        if (this.claimData && this.claimData.documentsNameWithLocation?.soc) {
            this.socpdfurl = this.claimData.documentsNameWithLocation.soc;
        } else if (
            this.claimData &&
            this.claimData.documentsNameWithLocation?.anh
        ) {
            this.socpdfurl = this.claimData.documentsNameWithLocation.anh;
        }

        this.addRowForm = this.formBuilder.group({
            masterCategory: new FormControl("", [Validators.required]),
            billLineItem: new FormControl("", [Validators.required]),
            unit: new FormControl(0, [
                Validators.required,
                Validators.pattern("[1-9][0-9]*"),
            ]),
            unitAmount: new FormControl(0, [
                Validators.required,
                Validators.pattern("[1-9][0-9]*"),
            ]),
            tariffRate: new FormControl(0, [
                Validators.required,
                Validators.pattern("[1-9][0-9]*"),
            ]),
            irdaiNonPayable: new FormControl(false, [Validators.required]),
            remarks: new FormControl("", [Validators.required]),
        });

        if (this.claimData) {
            this.populateBillTariffData();
        }
        // const listViewType = localStorage.getItem("toggleView");
        // if (listViewType) {
        //     this.toggleView = this.sharedservice.toBoolean(listViewType);
        // }
        this.mergecatergory();
        const listViewType = localStorage.getItem("saveToggleView");
        this.sharedservice.saveToggle = this.sharedservice.toBoolean(listViewType);

    }

    getCoordinates() {
        this.coordinates = (this.claimData?.tariffData || [])
            .map((item) => item?.bill_line_item_coordinates)
            .filter(
                (coord) =>
                    coord &&
                    coord.top != null &&
                    coord.bottom != null &&
                    coord.left != null &&
                    coord.right != null &&
                    coord.page_number != null
            );

        this.socCoordinates = (this.claimData?.tariffData || [])
            .map((item) => {
                const coords = item.line_item_coordinates || {};
                return {
                    left: coords.left,
                    top: coords.top,
                    width: coords.width,
                    height: coords.height,
                    page_number: Number(item.page_number),
                };
            })
            .filter(
                (coord) =>
                    coord &&
                    coord.height != null &&
                    coord.left != null &&
                    coord.width != null &&
                    coord.top != null &&
                    coord.page_number != null &&
                    !isNaN(coord.page_number) // Also check for valid number
            );
    }

    populateBillTariffData() {
        this.tariffDataList = this.claimData.tariffData as TariffDataResponse[];
        if (this.tariffDataList && this.tariffDataList.length > 0) {
            this.maxRowId = Math.max(
                ...this.tariffDataList.map((item) => item.row_id)
            );
        }
        this.groupedOrderedData = this.getOrderedLineItems();
        this.filteredDataList = this.groupedOrderedData;
        this.createObjOfSaving();
    }

    populateBillTariffDataByRefresh(data: any) {
        this.loaderService.show("Fetching Updated Claim Details...");
        this.tariffDataList = data.tariffData as TariffDataResponse[];
        if (this.tariffDataList && this.tariffDataList.length > 0) {
            this.maxRowId = Math.max(
                ...this.tariffDataList.map((item) => item.row_id)
            );
        }
        this.groupedOrderedData = this.getOrderedLineItems();
        this.filteredDataList = this.groupedOrderedData;
        this.createObjOfSaving();
    }

    async ngAfterViewInit() {
        await this.loadPDF(
            this.claimData.billS3Url,
            this.claimData.documentsNameWithLocation
        );
        await this.prepareAnnotationData(
            this.claimData.tariffData ? this.claimData.tariffData : null
        );
        await this.annotateBill();
    }

    gettingAllEditTableAccess() {
        this.editableA.toArray().forEach((child, index) => {
            // console.log(`Child ${index} data:`, child);
        });
        this.editableB.toArray().forEach((child, index) => {
            // console.log(`Child ${index} data:`, child);
        });
    }

    async loadPDF(
        url: string,
        documentsNameWithLocation: DocumentsNameWithLocation
    ) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/assets/pdfjs/pdf.worker.min.js";
        if (url) {
            this.billFileName = this.claimData.billName;
            const loadingTask = pdfjsLib.getDocument(url);
            this.pdfDoc = await loadingTask.promise;
        }

        await this.renderBillPages();

        if (documentsNameWithLocation && documentsNameWithLocation.anh) {
            const loadingTask = pdfjsLib.getDocument(documentsNameWithLocation.anh);
            this.socAnhFileName = this.extractFileNameFromUrl(
                documentsNameWithLocation.anh
            );
            this.socAnhPdfDoc = await loadingTask.promise;
            this.isSocVisible = false;
        } else if (documentsNameWithLocation && documentsNameWithLocation.soc) {
            const loadingTask = pdfjsLib.getDocument(documentsNameWithLocation.soc);
            this.socAnhFileName = this.extractFileNameFromUrl(
                documentsNameWithLocation.soc
            );
            this.socAnhPdfDoc = await loadingTask.promise;
            this.isSocVisible = true;
        }

        await this.renderSocAnhPages();
    }

    private async renderSocAnhPages() {
        if (this.socAnhPdfDoc) {
            this.socAnhTotalPages = this.socAnhPdfDoc.numPages;
            for (let pageNum = 1; pageNum <= this.socAnhTotalPages; pageNum++) {
                await this.renderBillSocPage(pageNum, false);
            }
        }
    }

    private async renderBillPages() {
        if (this.pdfDoc) {
            this.billTotalPages = this.pdfDoc.numPages;
            for (let pageNum = 1; pageNum <= this.billTotalPages; pageNum++) {
                await this.renderBillSocPage(pageNum, true);
            }
        }
    }

    async renderBillSocPage(pageNumber: number, isBill: boolean) {
        const page = isBill
            ? await this.pdfDoc?.getPage(pageNumber)
            : await this.socAnhPdfDoc?.getPage(pageNumber);

        if (page) {
            const viewport = isBill
                ? page.getViewport({ scale: this.billCurrentScale })
                : page.getViewport({ scale: this.socAnhCurrentScale });

            // Create canvas for this page
            const canvas = document.createElement("canvas");
            canvas.width = viewport.width;
            canvas.height = viewport.height;

            const context = canvas.getContext("2d")!;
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

    extractFileNameFromUrl(url: string): string {
        // Split the URL by '/' and get the last part
        if (url != null) {
            const fileNameWithParams = url.split("/").pop();
            if (fileNameWithParams) {
                // Remove query parameters and decode the file name
                return decodeURIComponent(fileNameWithParams.split("?")[0]);
            }
        }
        return "";
    }

    private async prepareAnnotationData(
        tariffDataList: TariffDataResponse[] | null
    ) {
        if (tariffDataList && tariffDataList.length > 0) {
            tariffDataList.forEach((tariffData) => {
                this.prepareBillTariffAnnotations(tariffData);
                this.prepareSOCAnnotations(tariffData);
            });
        }
    }

    private prepareBillTariffAnnotations(tariffData: TariffDataResponse) {
        if (
            tariffData &&
            tariffData.bill_line_item_coordinates &&
            tariffData.bill_line_item_coordinates.top &&
            tariffData.bill_line_item_coordinates.bottom &&
            tariffData.bill_line_item_coordinates.left &&
            tariffData.bill_line_item_coordinates.right &&
            tariffData.bill_line_item_coordinates.page_number
        ) {
            this.billAnnotations.push(
                this.billTariffService.getAnnotationFromCoordinates(
                    tariffData,
                    true,
                    this.billWidth,
                    this.billHeight,
                    this.socAnhWidth,
                    this.socAnhHeight
                )
            );
        }
    }

    private prepareSOCAnnotations(tariffData: TariffDataResponse) {
        if (
            tariffData &&
            tariffData.line_item_coordinates &&
            tariffData.line_item_coordinates.top &&
            tariffData.line_item_coordinates.left &&
            tariffData.line_item_coordinates.height &&
            tariffData.line_item_coordinates.width
        ) {
            this.socAnhAnnotations.push(
                this.billTariffService.getAnnotationFromCoordinates(
                    tariffData,
                    false,
                    this.billWidth,
                    this.billHeight,
                    this.socAnhWidth,
                    this.socAnhHeight
                )
            );
        }
    }

    private async annotateBill() {
        this.billAnnotations.forEach((annotation) => {
            this.scrollToAnnotation(annotation, false, true);
        });

        this.socAnhAnnotations.forEach((annotation) => {
            this.scrollToAnnotation(annotation, false, false);
        });
    }

    scrollToAnnotation(
        annotation: Annotation,
        isScroll: boolean = true,
        isBill: boolean
    ) {
        const container = isBill
            ? this.billPdfContainer.nativeElement
            : this.socPdfContainer.nativeElement;

        if (!annotation.pageIndex) return;

        // Get the canvas of the specified page
        const canvasList = container.children;
        const targetCanvas = canvasList[annotation.pageIndex - 1]; // Since pages are 1-based

        if (targetCanvas) {
            const containerRect = container.getBoundingClientRect();

            if (isScroll) {
                // Calculate scroll position so that the annotation is in view
                const scrollTopOffset =
                    targetCanvas.offsetTop + annotation.y - containerRect.height / 2;
                // Scroll smoothly
                container.scrollTo({
                    top: scrollTopOffset,
                    behavior: "smooth",
                });
            }

            const scale = isBill ? this.billCurrentScale : this.socAnhCurrentScale;
            if (!isScroll) {
                // Draw highlight
                const ctx = targetCanvas.getContext("2d")!;
                ctx.fillStyle = APP_CONSTANT.ANNOTATION_DEFAULT_COLOR_CODE; // Yellow semi-transparent
                const scaledX = annotation.x * scale;
                const scaledY = annotation.y * scale;
                const scaledWidth = annotation.width * scale;
                const scaledHeight = annotation.height * scale;
                ctx.fillRect(scaledX, scaledY, scaledWidth, scaledHeight); // Adjust highlight size
            }
        }
    }

    async focusOnBillLineItem(
        tariffDataResponse: TariffDataResponse,
        isBill: boolean
    ) {
        // Now if the clicked item is SOC / ANH bill item then we need to do some extra activity.
        if (!isBill) {
            this.isSocBoxVisible = true;
            // Add delay of 500ms so that left animation complete and element scroll to the required element
            await new Promise((resolve) => setTimeout(resolve, 500));
            if (tariffDataResponse.matched_document === "soc" && !this.isSocVisible) {
                await this.reRenderPDF(
                    this.claimData.documentsNameWithLocation.soc,
                    true
                ).then((r) => r);
            } else if (
                tariffDataResponse.matched_document === "anh" &&
                this.isSocVisible
            ) {
                await this.reRenderPDF(
                    this.claimData.documentsNameWithLocation.anh,
                    false
                ).then((r) => r);
            }
        } else {
            this.closeSocBox();
        }

        if (
            tariffDataResponse &&
            ((tariffDataResponse.bill_line_item_coordinates &&
                tariffDataResponse.bill_line_item_coordinates.top) ||
                (tariffDataResponse.line_item_coordinates &&
                    tariffDataResponse.line_item_coordinates.top))
        ) {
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
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/assets/pdfjs/pdf.worker.min.js";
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
        return row.insurer_tariff_rate != null
            ? row.insurer_tariff_rate
            : row.tariff_rate;
        // return (row.insurer_tariff_rate != null
        //     ? row.insurer_tariff_rate : row.tariff_rate).toLocaleString('en-IN');
    }

    getTariffAmount(row: TariffDataResponse) {
        return row.insurer_tariff_amount != null
            ? row.insurer_tariff_amount
            : row.tariff_amount;
        // (row.insurer_tariff_amount != null ? row.insurer_tariff_amount : row.tariff_amount).toLocaleString('en-IN');
    }

    getSavings(row: TariffDataResponse) {
        return row.insurer_savings != null ? row.insurer_savings : row.savings;
        // return (row.insurer_savings != null ? row.insurer_savings : row.savings).toLocaleString('en-IN');
    }

    protected readonly Math = Math;

    async zoomOut(isBill: boolean) {
        if (this.isZoomButtonDisabled(isBill)) return;

        if (isBill) {
            this.billZoomBtnDisable = true;
            this.billCurrentScale -= 0.2;
        } else {
            this.socAnhZoomBtnDisable = true;
            this.socAnhCurrentScale -= 0.2;
        }

        await this.scaleBillSocFile(isBill);
        this.enabledZoomBtn(isBill);
    }

    async zoomIn(isBill: boolean) {
        if (this.isZoomButtonDisabled(isBill)) return;

        if (isBill) {
            this.billCurrentScale += 0.2;
        } else {
            this.socAnhCurrentScale += 0.2;
        }

        await this.scaleBillSocFile(isBill);
        this.enabledZoomBtn(isBill);
    }

    private isZoomButtonDisabled(isBill: boolean) {
        if (isBill && this.billZoomBtnDisable) {
            return true;
        } else if (!isBill && this.socAnhZoomBtnDisable) {
            return true;
        }

        return false;
    }

    private enabledZoomBtn(isBill: boolean) {
        if (isBill) {
            this.billZoomBtnDisable = false;
        } else {
            this.socAnhZoomBtnDisable = false;
        }
    }

    private async scaleBillSocFile(isBill: boolean) {
        if (isBill) {
            this.billPdfContainer.nativeElement.innerHTML = "";
            await this.renderBillPages();
        } else {
            this.socPdfContainer.nativeElement.innerHTML = "";
            await this.renderSocAnhPages();
        }

        await this.annotateBill();
    }

    downloadPdf(isBill: boolean) {
        const pdfDoc = isBill ? this.pdfDoc : this.socAnhPdfDoc;
        const fileName = isBill ? this.billFileName : this.socAnhFileName;
        if (pdfDoc) {
            pdfDoc.getData().then((data: Uint8Array | any) => {
                const blob = new Blob([data], { type: "application/pdf" });
                const url = URL.createObjectURL(blob);

                const a = document.createElement("a");
                a.href = url;
                a.download = fileName;
                a.click();

                URL.revokeObjectURL(url);
            });
        } else {
            console.log("PDF not found");
        }
    }

    searchData($event: Event) {
        $event.preventDefault();
        if (!this.searchQuery.trim()) {
            this.filteredDataList = this.groupedOrderedData;
            this.otherFilterData = this.savingfiltered;
        }
        this.filteredDataList = this.groupedOrderedData.map(
            (group, index: number) => ({
                ...group,
                index,
                values: group.values.filter(
                    (lineItem) =>
                        lineItem.bill_line_item
                            .toLowerCase()
                            .includes(this.searchQuery.toLowerCase()) ||
                        lineItem.unit_amount.toString().includes(this.searchQuery) ||
                        lineItem.tariff_rate.toString().includes(this.searchQuery) ||
                        lineItem.tariff_amount.toString().includes(this.searchQuery)
                ),
            })
        );
        const q = this.searchQuery.trim().toLowerCase();
        this.otherFilterData = this.savingfiltered
            .map((group: any, index: number) => {
                const valueMatches = group.values.filter(
                    (lineItem: any) =>
                        lineItem.bill_line_item.toLowerCase().includes(q) ||
                        lineItem.unit_amount.toString().includes(q) ||
                        lineItem.tariff_rate.toString().includes(q) ||
                        lineItem.tariff_amount.toString().includes(q)
                );
                const categoryMatch = group.category.toLowerCase().includes(q);
                return {
                    ...group,
                    index,
                    values: categoryMatch ? group.values : valueMatches,
                };
            })
            .filter(
                (group: any) =>
                    group.category.toLowerCase().includes(q) || group.values.length > 0
            );
    }

    getOrderedLineItems(): {
        category: string;
        values: TariffDataResponse[];
        totalBillAmount: number;
    }[] {
        // Populate groupedData
        this.groupedData = new Map<string, TariffDataResponse[]>();
        this.tariffDataList?.forEach((item: TariffDataResponse) => {
            const category = item.master_category;
            if (!this.groupedData.has(category)) {
                this.groupedData.set(category, []);
            }
            item.insurer_unit_actual = item.insurer_unit;
            item.insurer_amount_actual = item.insurer_amount;
            item.irdai_payable_actual = item.irdai_payable;
            const insurerPerUnitAmtCalculated: number =
                item.insurer_amount / item.insurer_unit;
            item.insurer_per_unit_tariff = isNaN(insurerPerUnitAmtCalculated)
                ? 0
                : insurerPerUnitAmtCalculated;

            // if (item.irdai_payable && item.procedure_construct_payable) {
            this.groupedData.get(category)?.push(item);
            // }
        });

        const predefinedOrder = [
            "Room Rent",
            "Room & Nursing Charges",
            "Doctor Fees",
            "Investigation Charges",
            "Medicines & Consumables",
        ];

        const groupedDataOrdered: {
            category: string;
            values: TariffDataResponse[];
            totalBillAmount: number;
        }[] = [];

        // Now we need to sort the groupedData based on the predefinedOrder
        predefinedOrder.forEach((category) => {
            if (this.groupedData.has(category)) {
                // Calculate the totalBillAmount for the category
                const values = this.groupedData.get(category) || [];
                const totalBillAmount = values.reduce(
                    (sum, item) => sum + (item.insurer_bill_amount || item.total_bill_amount || 0),
                    0
                );

                // Push to groupedDataOrdered with totalBillAmount
                groupedDataOrdered.push({ category, values, totalBillAmount });

                // Remove the category after processing
                this.groupedData.delete(category);
            }
        });

        this.groupedData.forEach((data, category) => {
            // Calculate the totalBillAmount for the remaining categories
            const totalBillAmount = data.reduce(
                (sum, item) => sum + (item.insurer_bill_amount || item.total_bill_amount || 0),
                0
            );

            // Push the remaining categories with totalBillAmount
            groupedDataOrdered.push({ category, values: data, totalBillAmount });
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

    toggleCollapseother(index: number): void {
        // Check if the index is already in the activeSections array
        const sectionIndex = this.activeSectionsOther.indexOf(index);

        // If the section is already open, remove it (close it)
        if (sectionIndex !== -1) {
            this.activeSectionsOther.splice(sectionIndex, 1);
        } else {
            // If the section is not open, add it (open it)
            this.activeSectionsOther.push(index);
        }
    }

    // Listen to the scroll event on the window
    @HostListener("window:scroll", ["$event"])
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

    deleteSelectedRows(): void {
        if (this.draggedRows.length > 0) {
            this.draggedRows.forEach((row: any) => {
                for (const category of this.groupedOrderedData) {
                    const rowIndex = category.values.indexOf(row);
                    if (rowIndex > -1) {
                        category.values.splice(rowIndex, 1); // Remove the row from the category
                        this.deletedLineItems.push(row);
                        break;
                    }
                }
            });

            // Check if any category has rows left after deletion
            const hasRowsLeft = this.groupedOrderedData.some(
                (category) => category.values.length > 0
            );

            if (this.draggedRows.length <= 1) {
                // Assuming noDataHide is a flag you want to set here
                this.noDataHide = false; // This will hide the no data message if rows are removed
            }

            this.draggedRows = [];
            document.getElementById("delete_button")?.classList.remove("show");
            document.getElementById("deleteBox")?.classList.remove("show");
            this.isSaving = false;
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
        //  this.addLineItemData([this.tariffRowData])
        // if (this.groupedOrderedData) {
        //     let dataFound: boolean = false;
        //     this.groupedOrderedData.filter((category) => {
        //         if (category.category === this.tariffRowData.master_category) {
        //             dataFound = true;
        //             category.values.push(this.tariffRowData);
        //         }
        //     });
        //     // if(dataFound){           
        //     // this.groupedOrderedData.push(...this.groupedOrderedData)
        //     // }

        //     if (!dataFound) {
        //         this.groupedOrderedData.push({
        //             category: this.tariffRowData.master_category,
        //             values: [this.tariffRowData],
        //             totalBillAmount: [this.tariffRowData].reduce(
        //                 (sum, item) => sum + (item.insurer_bill_amount || item.total_bill_amount || 0),
        //                 0
        //             )
        //         });
        //     }
        // }
        const newItem = this.tariffRowData;


        this.claimData.tariffData.push({ ...newItem });
        // this.newLineItem.push({ ...newItem });
        this.populateBillTariffData()

        this.tariffRowData = {} as TariffDataResponse;
        this.resetAddRowForm();
        if ((this.deletedLineItems || []).length == this.tariffDataList.length) {
            this.saveTariffpage();
        }
        // this.showSaveTariffBtn = true;
        this.isSaving = false;
        // @ts-ignore      
        this.closeModal.nativeElement.click();
    }

    onMasterCategoryChange(value: string) {
    }

    resetAddRowForm() {
        // this.addRowForm.reset();
        this.addRowForm.reset({
            masterCategory: "",
            billLineItem: "",
            unit: "",
            unitAmount: "",
            tariffRate: "",
            allowedNumberOfUnitsByProcedure: "",
            irdaiNonPayable: false,
            remarks: "",
        });
    }

    private setTariffRowData() {
        this.tariffRowData.row_id = ++this.maxRowId;
        this.tariffRowData.bill_line_item =
            this.addRowForm.get("billLineItem")?.value;
        this.tariffRowData.master_category =
            this.addRowForm.get("masterCategory")?.value;
        this.tariffRowData.unit = parseInt(this.addRowForm.get("unit")?.value, 10);
        this.tariffRowData.unit_amount = parseInt(
            this.addRowForm.get("unitAmount")?.value,
            10
        );
        this.tariffRowData.tariff_rate = parseInt(
            this.addRowForm.get("tariffRate")?.value,
            10
        );
        this.tariffRowData.allowed_units_by_proc_construct = parseInt(
            this.addRowForm.get("allowedNumberOfUnitsByProcedure")?.value,
            10
        );
        this.tariffRowData.irdai_payable =
            !this.addRowForm.get("irdaiNonPayable")?.value;
        this.tariffRowData.remarks = this.addRowForm.get("remarks")?.value;
        this.tariffRowData.level2CategoryName = "";
        this.tariffRowData.total_bill_amount =
            this.tariffRowData.unit * this.tariffRowData.unit_amount;

        const deduction = this.getDeduction(this.tariffRowData);

        this.tariffRowData.tariff_rate_for_additional_room_type =
            this.tariffRowData.tariff_rate;
        this.tariffRowData.cost_depends_on_room_type = false;
        this.tariffRowData.tariff_amount =
            this.tariffRowData.unit * this.tariffRowData.tariff_rate;
        this.tariffRowData.tariff_amount_actual = this.tariffRowData.tariff_amount;
        this.tariffRowData.admissible_amount = this.tariffRowData.tariff_amount;
        this.tariffRowData.tariff_application_reference_text =
            this.tariffRowData.bill_line_item.toUpperCase();
        this.tariffRowData.procedure_construct_payable = true;
        this.tariffRowData.procedure_construct_payable_text =
            "Payable by Procedure Construct";
        this.tariffRowData.color = "#ffffff";
        this.tariffRowData.savings = deduction;
        this.tariffRowData.savingsAfterModification = this.tariffRowData.deduction;
        this.tariffRowData.admissible_amount_without_procedure_construct =
            this.tariffRowData.tariff_amount; // ToDO: We will handle this later.
        this.tariffRowData.deleted = false;
    }

    getDeduction(tariffRowData: TariffDataResponse) {
        let tariffDifference = Math.max(
            0,
            tariffRowData.unit_amount - tariffRowData.tariff_rate
        );
        let notAllowedUnits = Math.max(
            0,
            tariffRowData.unit - tariffRowData.allowed_units_by_proc_construct
        );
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
                tariffSavings =
                    tariffDifference * Math.max(0, tariffRowData.unit - notAllowedUnits);
            }
        }
        return irdaiSavings + pcDeduction + tariffSavings;
    }

    newLineItemRows() {
        this.newLineItem.push(this.tariffRowData);
        this.showSaveTariffBtn = true;
    }

    saveTariff() {
        this.isSaving = true;
        this.saveTariffUpdate.claimNumber = this.claimData.intimationNumber;
        this.saveTariffUpdate.claimDataId = this.claimData.id;
        this.saveTariffUpdate.deletedLineItems = this.deletedLineItems;
        this.saveTariffUpdate.newLineItems = this.newLineItem;
        this.saveTariffUpdate.editedLineItems = this.editedLineItems;
        this.saveTariffUpdate.insurerUserId = "";
        this.loaderService.show("Saving Tariff...");
        this.claimDetailService
            .saveTariff(this.saveTariffUpdate)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        const data = response.data;
                        this.loaderService.hide();
                        this.clearForm();
                    } else {
                        this.alertService.error(
                            response.message,
                            this.alertService.options
                        );
                        this.loaderService.hide();
                    }
                },
                error: (e) => {
                    this.loaderService.hide();
                    this.alertService.error(
                        e ?? "Oops! Something went wrong.",
                        this.alertService.options
                    );
                    this.clearForm();
                },
                complete: () => {
                    this.refreshClaimDataEvent.emit('refresh');
                    this.loaderService.hide();
                },
            });
    }

    clearForm() {
        this.saveTariffUpdate.claimNumber = "";
        // this.saveTariffUpdate.claimDataId = null;
        this.saveTariffUpdate.deletedLineItems = [];
        this.saveTariffUpdate.newLineItems = [];
        this.saveTariffUpdate.editedLineItems = [];
        this.saveTariffUpdate.insurerUserId = "";
    }

    clearAllTariffChanges() {
        this.editedLineItems = [];
        this.deletedLineItems = [];
        this.newLineItem = [];
        this.updatedEditedLineItems = [];
    }

    ngOnDestroy(): void {
        this.claimData = {} as ClaimDetailsResponse;
        const y = this.scrollDiv?.nativeElement?.scrollTop;
        this.billTariffService.setScroll(this.scrollKey, y);
        this.scrollDiv?.nativeElement?.removeEventListener('scroll', this.onScroll);
    }

    onIrdaiChange(event: Event, row: TariffDataResponse, idx: number) {
        row.irdai_payable = !row.irdai_payable;
        this.setAmountComponents(row);
        this.checkLineItemEdited(row);
        // Sync the single-line toggle change into the accumulated edit list
        const index = this.updatedEditedLineItems.findIndex(
            (item: any) => item.row_id === row.row_id
        );
        if (index !== -1) {
            this.updatedEditedLineItems[index] = {
                ...this.updatedEditedLineItems[index],
                ...row,
            };
        } else {
            this.updatedEditedLineItems.push({ ...row });
        }
        this.editedLineItems = this.updatedEditedLineItems.filter(
            (item: any) => !item.isNewRow
        );
        this.showSaveTariffBtn = true;
    }

    private setAmountComponents(row: TariffDataResponse) {
        const unitAmount = row.unit_amount;
        const tariffUnitAmount = row.tariff_rate;
        const units = row.unit;
        const tariffAllowedUnits = row.irdai_payable ? row.unit : 0;
        const allowedUnits = row.irdai_payable
            ? row.allowed_units_by_proc_construct
            : 0;

        row.tariff_amount = tariffUnitAmount * allowedUnits;
        row.procedure_construct_savings =
            tariffUnitAmount * (units - row.allowed_units_by_proc_construct);
        row.tariff_amount_actual = tariffUnitAmount * units;
        row.admissible_amount = tariffUnitAmount * allowedUnits;
        row.savings = row.total_bill_amount - row.admissible_amount;
        row.deduction = row.total_bill_amount - row.admissible_amount;
        row.insurer_amount = row.admissible_amount;
        row.admissible_amount_without_procedure_construct =
            tariffAllowedUnits * tariffUnitAmount;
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
        this.pdfLoad(this.claimData.billS3Url, pagenumber);

        if (this.pdfViewer) {
            const pdfUrl =
                this.claimData.billS3Url +
                "#page=" +
                index.bill_line_item_coordinates.page_number;
            this.pdfViewer.nativeElement.src = pdfUrl;
            this.pdfLoad(this.pdfViewer.nativeElement.src, pagenumber);
        }
    }

    async pdfLoad(url: string, index: number): Promise<void> {
        try {
            if (url !== this.iframePdfUrl) {
                this.iframePdfUrl = url;
                if (!(await this.fetchPdfData())) return;
            }

            const highlightAnnotations = this.getValidAnnotations();
            const annotatedBytes = await this.annotatePdf(
                highlightAnnotations,
                index
            );

            if (!annotatedBytes) {
                if (this.claimData.billS3Url) {
                    this.billUrl = this.bypassAndSanitize(this.claimData.billS3Url);
                }
                console.error("Error generating annotated PDF");
                return;
            }

            this.displayPdf(annotatedBytes, url, index);
        } catch (error) {
            console.error("Error loading or annotating PDF:", error);
        }
    }

    async annotatePdf(
        highlightAnnotations: Annotation[],
        index: number
    ): Promise<Uint8Array | null> {
        try {
            if (highlightAnnotations.length === 0) {
                this.show = false;
                if (this.show === false) {
                    if (
                        this.claimData.billS3Url === null ||
                        this.claimData.billS3Url === undefined
                    ) {
                        this.billUrlClaimDocumentMaster = this.bypassAndSanitize(
                            this.claimData.claimDocumentMaster[0].preSignedUrl
                        );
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
            console.error("Error annotating PDF:", error);
            return null;
        }
    }

    async fetchPdfData(): Promise<boolean> {
        try {
            const response = await fetch(this.iframePdfUrl);

            if (!response.ok) {
                console.error(
                    "Failed to fetch PDF:",
                    response.status,
                    response.statusText
                );
                return false;
            }

            this.pdfBytes = await response.arrayBuffer();
            if (!this.pdfBytes || this.pdfBytes.byteLength === 0) {
                console.error("PDF data is empty or invalid");
                return false;
            }
            return true;
        } catch (error) {
            console.error("Error fetching PDF data:", error);
            return false;
        }
    }

    displayPdf(
        annotatedBytes: Uint8Array | null,
        url: string,
        index: number
    ): void {
        const pdfUrl = annotatedBytes
            ? URL.createObjectURL(
                new Blob([annotatedBytes as any], { type: "application/pdf" })
            )
            : url;
        if (index > 0) {
            this.AnnotationBillDocument =
                this.sanitizer.bypassSecurityTrustResourceUrl(
                    `${pdfUrl}#page=${index}`
                );
        } else {
            const index = this.annotations[0].pageIndex + 1;
            this.AnnotationBillDocument =
                this.sanitizer.bypassSecurityTrustResourceUrl(
                    `${pdfUrl}#page=${index}`
                );
        }
    }

    checkTariffLineItemCoordinates(line_item_coordinates: LineItemCoordinates) {
        return (
            line_item_coordinates &&
            line_item_coordinates.top &&
            line_item_coordinates.height &&
            line_item_coordinates.width &&
            line_item_coordinates.left
        );
    }

    private addElementToEditableLineItems(row: TariffDataResponse) {
        // Check if editedLineItems contains the row then replace the row with the new values else add
        const index = this.editedLineItems.findIndex(
            (item) => item.row_id === row.row_id
        );
        if (index > -1) {
            this.editedLineItems[index] = row;
        } else {
            this.editedLineItems.push(row);
        }
        // Keep the master edited list in sync so single-item toggles are saved
        const uIndex = this.updatedEditedLineItems.findIndex(
            (item: any) => item.row_id === row.row_id
        );
        if (uIndex > -1) {
            this.updatedEditedLineItems[uIndex] = {
                ...this.updatedEditedLineItems[uIndex],
                ...row,
            };
        } else {
            this.updatedEditedLineItems.push({ ...row });
        }
        this.onChangeEditableLineItems();
    }

    checkLineItemEdited(row: TariffDataResponse) {
        const rowUpdateTotalAmount =
            row.insurer_per_unit_tariff && row.insurer_unit
                ? row.insurer_per_unit_tariff * row.insurer_unit
                : 0;
        row.row_updated =
            row.insurer_unit_actual != row.insurer_unit ||
            row.insurer_amount_actual != rowUpdateTotalAmount ||
            row.irdai_payable != row.irdai_payable_actual;

        // Now if row is updated check for the valid values in the insurerUnit and insurer_amount. If valid then remove
        // error else add appropriate value to show in UI
        if (row.row_updated) {
            if (row.unit < 0) {
                row.error = "Unit cannot be negative";
            } else if (row.insurer_per_unit_tariff < 0) {
                row.error = "Amount cannot be negative";
            } else if (rowUpdateTotalAmount > row.total_bill_amount) {
                row.error = "Amount cannot be greater than total bill amount";
                this.alertService.error(
                    `Amount ${rowUpdateTotalAmount} cannot be greater than line item bill amount 
                    ${row.total_bill_amount}`,
                    this.alertService.options
                );
            } else if (!row.remarks) {
                row.error = "Please select the reason for the line item update";
                // this.alertService.error(row.error, this.alertService.options);
            } else {
                row.error = "";
            }

            row.insurer_amount = rowUpdateTotalAmount;
            this.addElementToEditableLineItems(row);
        } else {
            // check of row added in editedLineItems array if exist remove it.
            const index = this.editedLineItems.findIndex(
                (item) => item.row_id === row.row_id
            );
            if (index > -1) {
                this.editedLineItems.splice(index, 1);
            }
            const uIndex = this.updatedEditedLineItems.findIndex(
                (item: any) => item.row_id === row.row_id
            );
            if (uIndex > -1) {
                this.updatedEditedLineItems.splice(uIndex, 1);
            }
            this.onChangeEditableLineItems();
        }
    }

    focusOnAnnotation(selectedPageIndex: number | null): void {
        if (selectedPageIndex === null) return;

        setTimeout(() => {
            const iframeElement = this.show
                ? document.getElementById("newiframe")
                : document.querySelector(".iframeurlrest");
            if (!iframeElement || !(iframeElement instanceof HTMLIFrameElement))
                return;

            const iframe = iframeElement;
            if (!iframe.contentWindow) return;

            try {
                const iframeDocument =
                    iframe.contentDocument || iframe.contentWindow.document;
                if (!iframeDocument) {
                    console.warn("Could not access the iframe document.");
                    return;
                }
                const annotationElement = document.querySelector(`#newiframe`);

                if (annotationElement) {
                    annotationElement.scrollIntoView({
                        behavior: "smooth",
                        block: "end",
                    });
                    const annotationPosition = annotationElement.getBoundingClientRect();
                    const iframePosition = iframe.getBoundingClientRect();
                    if (annotationPosition.top < iframePosition.top) {
                        iframe.contentWindow.scrollTo({
                            top: iframePosition.top - iframe.contentWindow.innerHeight * 0.5,
                            behavior: "smooth",
                        });
                    } else if (annotationPosition.bottom > iframePosition.bottom) {
                        iframe.contentWindow.scrollTo({
                            top: iframePosition.top + iframe.contentWindow.innerHeight * 0.5,
                            behavior: "smooth",
                        });
                    }
                    annotationElement.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                    });
                    (annotationElement as HTMLElement).focus();
                } else {
                    console.warn("No annotation found for the selected page.");
                }
            } catch (error) {
                console.error("Error focusing on annotation:", error);
            }
        }, 1000);
    }

    private onChangeEditableLineItems() {
        // Now check if any row is updated and has error then set the flag to true
        this.isEditedLineItemError = this.editedLineItems.some(
            (item) => item.error !== ""
        );
        // this.showSaveTariffBtn =
        //     this.editedLineItems.length > 0 && !this.isEditedLineItemError;
    }

    fireSplitViewEvent() {
        this.splitViewEvent.emit("split-view");
    }

    protected readonly isFinite = isFinite;

    reAssinment() {
        const getRowId = this.editedLineItems.map((item) => item.row_id);
        const lineData = { reAssignType: "bill", reassigned_rows: getRowId };

    }

    onDataChange(event: any) {
        const index = this.updatedEditedLineItems.findIndex(
            (item: any) => item.row_id === event.row_id
        );
        if (index !== -1) {
            // Merge with existing to preserve all properties (from IRDAI toggle, previous edits, etc.)
            this.updatedEditedLineItems[index] = { ...this.updatedEditedLineItems[index], ...event };
        } else {
            // Push new item
            this.updatedEditedLineItems.push({ ...event });
        }
        this.editedLineItems = this.updatedEditedLineItems.filter(
            (item: any) => !item.isNewRow
        );
        this.showSaveTariffBtn = true;

    }

    onDataChangepayable(event: any) {
        // Apply the same calculation logic as global toggle (getCheckedWithReassigned)
        // This ensures single toggle works exactly like global toggle
        const updatedRow = { ...event };

        // Check if this is an IRDAI toggle change
        const irdaiPayable = updatedRow.insurer_irdai_payable !== undefined
            ? updatedRow.insurer_irdai_payable
            : (updatedRow.irdai_payable !== undefined ? updatedRow.irdai_payable : undefined);

        if (irdaiPayable !== undefined) {
            // Apply the same logic as getCheckedWithReassigned for IRDAI toggle
            if (irdaiPayable == false) {
                // IRDAI Non-Payable: Set savings to full bill amount, tariff amount to 0
                updatedRow.insurer_savings = parseFloat(
                    Number(
                        (updatedRow.insurer_unit || updatedRow.unit || 0) *
                        (updatedRow.insurer_unit_amount || updatedRow.unit_amount || 0)
                    ).toFixed(2)
                );
                updatedRow.insurer_tariff_amount = 0;
            } else {
                // IRDAI Payable: Calculate tariff amount and rate
                if (updatedRow.insurer_savings == null || updatedRow.insurer_savings === 0) {
                    let tariff_amount =
                        (updatedRow.insurer_unit || updatedRow.unit || 0) *
                        (updatedRow.insurer_unit_amount || updatedRow.unit_amount || 0);
                    updatedRow.insurer_tariff_amount = parseFloat(
                        Number(tariff_amount).toFixed(2)
                    );
                    updatedRow.insurer_tariff_rate = (updatedRow.insurer_unit_amount || updatedRow.unit_amount);
                    updatedRow.insurer_savings = 0;
                } else {
                    // If savings exist, convert to tariff amount
                    let tariff_amount =
                        (updatedRow.insurer_unit || updatedRow.unit || 0) *
                        (updatedRow.insurer_unit_amount || updatedRow.unit_amount || 0);
                    updatedRow.insurer_tariff_amount = parseFloat(
                        Number(tariff_amount).toFixed(2)
                    );
                    updatedRow.insurer_tariff_rate = (updatedRow.insurer_unit_amount || updatedRow.unit_amount);
                    updatedRow.insurer_savings = 0;
                }
            }
        }

        const index = this.updatedEditedLineItems.findIndex(
            (item: any) => item.row_id === updatedRow.row_id
        );
        if (index !== -1) {
            // Merge with existing to preserve all properties (from previous edits, etc.)
            this.updatedEditedLineItems[index] = { ...this.updatedEditedLineItems[index], ...updatedRow };
        } else {
            // Push new item
            this.updatedEditedLineItems.push({ ...updatedRow });
        }

        this.editedLineItems = this.updatedEditedLineItems.filter(
            (item: any) => !item.isNewRow
        );
        // Ensure Save Tariff button is enabled for single-item IRDAI toggle
        this.showSaveTariffBtn = true;
    }


    saveTariffpage(type?: any) {
        // debugger
        if ((this.newLineItem || []).length > 0) {
            const maxRowId = Math.max(
                ...this.dataService?.claimData()?.tariffData.map((item: any) => item.row_id)
            );
            this.newLineItem = this.newLineItem.map((item, i) => ({
                ...item,
                row_id: maxRowId + i + 1,
            }));
        }
        // Ensure editedLineItems is up-to-date from updatedEditedLineItems
        // This ensures all edits (from cell changes, IRDAI toggle, etc.) are included
        // this.editedLineItems = this.updatedEditedLineItems.filter(
        //     (item: any) => !item.isNewRow
        // );
        this.isSaving = true;
        this.saveTariffUpdate.claimNumber = this.claimData.intimationNumber;
        this.saveTariffUpdate.claimDataIdStr = this.claimData.id;
        this.saveTariffUpdate.deletedLineItems = this.deletedLineItems;
        this.saveTariffUpdate.newLineItems = this.newLineItem;
        this.saveTariffUpdate.editedLineItems = this.editedLineItems;
        this.saveTariffUpdate.insurerUserId = "";
        this.loaderService.show("Saving Tariff...");
        this.claimDetailService
            .saveTariff(this.saveTariffUpdate)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.alertService.success(response.message || "Tariff saved successfully.",
                            this.alertService.options
                        );
                        this.deletedLineItems = [];
                        if (type == "forTariff") {
                            this.updateClaimTariff.emit("forTariff");
                        } else {
                            this.updateClaimTariff.emit("update");
                        }
                        this.afterupdatetariffevent();
                    } else {
                        this.alertService.error(
                            response.message,
                            this.alertService.options
                        );
                        this.loaderService.hide();
                    }
                },
                error: (e: any) => {
                    if (e == "undefined") {
                        this.loaderService.show("Please Wait Tariff is Saving...");
                        this.alertService.success("Tariff saved successfully.",
                            this.alertService.options
                        );
                        setTimeout(() => {
                            this.afterupdatetariffevent();
                            this.updateClaimTariff.emit("update");
                            this.loaderService.hide();
                        }, 500);
                        return
                    }
                    this.alertService.error(
                        e ?? "Oops! Something went wrong.",
                        this.alertService.options
                    );
                    this.clearForm();

                },
                complete: () => {
                    this.refreshClaimDataEvent.emit('refresh');
                    this.loaderService.hide();
                    // this.loaderService.hide();
                    // this.shareClaimdataService.isshowUpdateTariff = false;

                },
            });
    }

    afterupdatetariffevent() {
        this.reassignementactive = false;
        this.clearForm();
        this.clearAllTariffChanges();
        this.multipleCategorySelected = [];
        this.loaderService.hide();
        this.shareClaimdataService.isshowUpdateTariff = false;
        this.loaderService.hide();
    }

    focusOnBillEvent(event: any) {
        this.focusOnBillLineItem(event, true);
    }

    toggleViewLayout(type: any) {
        this.sharedservice.saveToggle = type;
        localStorage.setItem("saveToggleView", type.toString());
    }

    createObjOfSaving() {
        const masterData: any = this.tariffDataList;
        const savingValues: any[] = [];
        const irdaValues: any[] = [];
        let totalSaving = 0;
        let irdatotalSaving = 0;
        if (masterData && masterData.length > 0) {
            for (const item of masterData) {
                if (item.updated) {
                    if (
                        (item.insurer_savings > 0) &&
                        item.insurer_irdai_payable === true
                    ) {
                        savingValues.push(item);
                        totalSaving += item.insurer_savings;
                    }
                    if (item.insurer_irdai_payable === false) {
                        irdaValues.push(item);
                        irdatotalSaving += item.insurer_savings;
                    }
                } else {
                    if (
                        (item.savings > 0) &&
                        item.irdai_payable === true
                    ) {
                        savingValues.push(item);
                        totalSaving += item.savings;
                    }
                    if (item.irdai_payable === false) {
                        irdaValues.push(item);
                        irdatotalSaving += item.savings;
                    }
                }
            }
            this.savingfiltered = [
                {
                    category: "Tariff Overcharging",
                    values: savingValues,
                    totalSaving,
                },
                {
                    category: "IRDAI Non-Payables",
                    values: irdaValues,
                    totalSaving: irdatotalSaving,
                }
            ];
            this.otherFilterData = this.savingfiltered;
            this.restoreScrollPos();
        }
    }

    updatemodifytariff(event: any) {
        this.saveScrollPos();
        const masterData: any = this.tariffDataList;
        const updateData: any = event;
        const updateMap = new Map();
        updateData.forEach((item: any) => {
            updateMap.set(item.row_id, item);
        });
        const updatedMaster = masterData.map((masterItem: any) => {
            if (updateMap.has(masterItem.row_id)) {
                return { ...updateMap.get(masterItem.row_id) };
            }
            return masterItem; // Keep original if no update found
        });

        this.tariffDataList = updatedMaster;
        if (this.tariffDataList && this.tariffDataList.length > 0) {
            this.maxRowId = Math.max(
                ...this.tariffDataList.map((item) => item.row_id)
            );
        }
        this.groupedOrderedData = this.getOrderedLineItems();
        this.filteredDataList = this.groupedOrderedData;
        this.createObjOfSaving();

        // // Update updatedEditedLineItems with all changed rows from the event
        // // This ensures all edits are captured, even from bulk operations like IRDAI toggle
        // updateData.forEach((item: any) => {
        //     // Only update non-new rows in updatedEditedLineItems
        //     if (!item.isNewRow) {
        //         const index = this.updatedEditedLineItems.findIndex(
        //             (existingItem: any) => existingItem.row_id === item.row_id
        //         );
        //         if (index !== -1) {
        //             // Merge with existing to preserve any additional properties
        //             this.updatedEditedLineItems[index] = { ...this.updatedEditedLineItems[index], ...item };
        //         } else {
        //             // Add new edited item
        //             this.updatedEditedLineItems.push({ ...item });
        //         }
        //     }
        // });

        // // Update editedLineItems from updatedEditedLineItems to keep them in sync
        // this.editedLineItems = this.updatedEditedLineItems.filter(
        //     (item: any) => !item.isNewRow
        // );
        this.showSaveTariffBtn = true;
    }

    onCheckboxChange(event: Event, data: any) {
        const inputEl = event.target as HTMLInputElement;
        // true or false
        this.addReAssignedKey(inputEl.checked, data);
    }

    onTariffSummaryreassignement(event: Event, data: any) {
        const inputEl = event.target as HTMLInputElement;
        this.addReAssignedKey(inputEl.checked, data);
    }

    addReAssignedKey(checkboxValue: boolean, inputData: any) {
        const mergedValues: any[] = (
            Array.isArray(inputData) ? inputData : [inputData]
        ).flatMap((category) =>
            (category.values || []).map((v: any) => ({
                ...v,
                checked: checkboxValue,
            }))
        );
        this.mergeValueUpdated = mergedValues;
        this.updatemodifytariff(mergedValues);
        //  this.updatemodifytariff(updateCheckBoxData)
    }

    allValuesReAssignedTrue(data: any): boolean {
        // Guard: if no values array, return false
        if (!data || !Array.isArray(data.values)) {
            return false;
        }
        return data.values.every((v: any) => v.checked === true);
    }

    checkValueRow(data: any): boolean {
        // Guard: if no values array, return false
        if (!data || !Array.isArray(data)) {
            return false;
        }
        return data.some((v: any) => v.checked === true);
    }

    allObjectsAndValuesReAssignedTrue(data: any[]): boolean {

        if (!Array.isArray(data)) return false;
        return data.every(
            (category) =>
                (category.values.length > 0 && Array.isArray(category.values)) &&
                category.values.every((v: any) => v.checked == true)
        );
    }

    updategroup(event: any, check?: any) {
        if (event == "reAssigned") {
            this.reassignementactive = !this.reassignementactive;
            this.editedLineItems = this.getCheckedWithReassigned(
                event,
                this.reassignementactive
            );
            if (this.reassignementactive) {
                this.alertService.success(
                    "Group Re-Assign Tariff....  ",
                    this.alertService.options
                );
                this.updateRowId();
            } else {
                this.alertService.success(
                    "Reset Group Re-Assigned Tariff....  ",
                    this.alertService.options
                );

            }
        } else if (event == "insurer_irdai_payable") {
            this.irdaiactive = check;
            this.editedLineItems = this.getCheckedWithReassigned(
                event,
                this.irdaiactive
            );
            // Update updatedEditedLineItems with all the changed items from IRDAI toggle
            this.editedLineItems.forEach((item: any) => {
                if (!item.isNewRow) {
                    const index = this.updatedEditedLineItems.findIndex(
                        (existingItem: any) => existingItem.row_id === item.row_id
                    );                   
                    item.remarks = this.getBillLineItemRemarks(item);
                    if (index !== -1) {
                        // Merge with existing to preserve any additional properties
                        this.updatedEditedLineItems[index] = { ...this.updatedEditedLineItems[index], ...item };
                    } else {
                        // Add new edited item
                        this.updatedEditedLineItems.push({ ...item });
                    }
                }
            });
            // Keep editedLineItems in sync
            this.editedLineItems = this.updatedEditedLineItems.filter(
                (item: any) => !item.isNewRow
            );
            this.updatemodifytariff(this.editedLineItems);
        }

        // this.editedLineItems = this.getCheckedWithReassigned(event);
    }

    private getBillLineItemRemarks(tariffDataResponse: TariffDataResponse) {
        
        let remarks: string = "";
        tariffDataResponse.insurer_bill_amount=  tariffDataResponse?.insurer_bill_amount ?? tariffDataResponse.total_bill_amount;
        if (!tariffDataResponse.insurer_irdai_payable) {
            remarks = `NME deduction of Rs. ${tariffDataResponse.insurer_bill_amount
                } deducted for ${tariffDataResponse.bill_line_item}`;
        } else if (tariffDataResponse.insurer_bill_amount
            > tariffDataResponse.insurer_tariff_amount) {            
            remarks = `As per agreed Tariff Rs ${tariffDataResponse.insurer_bill_amount
                - tariffDataResponse.insurer_tariff_amount} has been deducted against the charges of ${tariffDataResponse.bill_line_item} of Rs ${tariffDataResponse.insurer_bill_amount
                }`;
        }
        return remarks;
    }

    getCheckedWithReassigned(type: string, setValuechecked: boolean): any[] {
        // debugger
        return this.tariffDataList
            .filter((item: any) => item.checked)
            .map((item: any) => {
                if (
                    // type == "procedure_construct_payable" ||
                    type == "insurer_irdai_payable"
                ) {
                    // let pc = this.medicalactive;
                    let irdai = this.irdaiactive;
                    // if (type == "procedure_construct_payable") {
                    //     pc = setValuechecked;
                    // }
                    if (type == "insurer_irdai_payable") {
                        irdai = setValuechecked;
                    }
                    // pc == false ||
                    if (irdai == false) {
                        item.insurer_savings = parseFloat(
                            Number(
                                (item.insurer_unit || item.unit) *
                                (item.insurer_unit_amount || item.unit_amount)
                            ).toFixed(2)
                        );
                        item.insurer_tariff_amount = 0;
                    } else {
                        if (item.insurer_savings == null || item.insurer_savings === 0) {
                            let tariff_amount =
                                (item.insurer_unit || item.unit) *
                                (item.insurer_unit_amount || item.unit_amount);
                            item.insurer_tariff_amount = parseFloat(
                                Number(tariff_amount).toFixed(2)
                            );
                            item.insurer_tariff_rate = (item.insurer_unit_amount || item.unit_amount);
                            item.insurer_savings = 0;
                        } else {
                            if (
                                // pc == true &&
                                // pc == undefined &&
                                // pc == true &&
                                (
                                    irdai == undefined &&
                                    item.insurer_irdai_payable == true) ||
                                (
                                    irdai == true &&
                                    item.procedure_construct_payable == true) ||
                                (irdai == true)
                            ) {
                                let tariff_amount =
                                    (item.insurer_unit || item.unit) *
                                    (item.insurer_unit_amount || item.unit_amount);
                                item.insurer_tariff_amount = parseFloat(
                                    Number(tariff_amount).toFixed(2)
                                );
                                item.insurer_tariff_rate = (item.insurer_unit_amount || item.unit_amount);
                                item.insurer_savings = 0;
                            }
                        }
                    }
                    this.shareClaimdataService.isshowUpdateTariff = true;
                }
                return { ...item, [type]: setValuechecked };
            });
    }

    checkReAssignmentSolved(groupDataObj: any, solveTyep: boolean) {
        this.editedLineItems = groupDataObj.values
            // .filter((item: any) => item.reAssigned)
            .map((item: any) => ({
                ...item,
                reAssignementResolved: solveTyep,
                reAssigned: !solveTyep,
            }));
        // Update updatedEditedLineItems with all the changed items
        this.editedLineItems.forEach((item: any) => {
            if (!item.isNewRow) {
                const index = this.updatedEditedLineItems.findIndex(
                    (existingItem: any) => existingItem.row_id === item.row_id
                );
                if (index !== -1) {
                    // Merge with existing to preserve any additional properties
                    this.updatedEditedLineItems[index] = { ...this.updatedEditedLineItems[index], ...item };
                } else {
                    // Add new edited item
                    this.updatedEditedLineItems.push({ ...item });
                }
            }
        });
        // Keep editedLineItems in sync
        this.editedLineItems = this.updatedEditedLineItems.filter(
            (item: any) => !item.isNewRow
        );
        this.updatemodifytariff(this.editedLineItems);
    }

    hasReassigned(data: any): boolean {
        return (
            data.values?.some(
                (v: any) => v.reAssigned === true && v.reAssignementResolved == false
            ) || false
        );
    }

    hasReassignedsolved(data: any): boolean {
        return (
            data.values?.some((v: any) => v.reAssignementResolved == true) || false
        );
    }

    updateRowId() {
        const getRowId = this.editedLineItems.map((item) => item.row_id);
        const lineData = { reAssignType: "bill", reassigned_rows: getRowId };

    }

    onDrop(event: DragEvent, category: any): void {
        event.preventDefault();
        this.dragCatgorySelected = category;
        this.activeItems = category;
    }

    onDragOver(event: DragEvent, category: string): void {
        event.preventDefault();
        this.activeItems = category;
    }

    onDragLeave(event: DragEvent): void {
        event.preventDefault();
        this.activeItems = "";
    }

    toggleActive(updatedata: any) {
        this.multipleCategorySelected = (this.multipleCategorySelected || []).length > 0 ? [...this.multipleCategorySelected, ...updatedata] : updatedata;
        // Update updatedEditedLineItems with all the changed items
        this.multipleCategorySelected.forEach((item: any) => {
            if (!item.isNewRow) {
                const index = this.updatedEditedLineItems.findIndex(
                    (existingItem: any) => existingItem.row_id === item.row_id
                );
                if (index !== -1) {
                    // Merge with existing to preserve any additional properties
                    this.updatedEditedLineItems[index] = { ...this.updatedEditedLineItems[index], ...item };
                } else {
                    // Add new edited item
                    this.updatedEditedLineItems.push({ ...item });
                }
            }
        });
        // Keep editedLineItems in sync
        this.editedLineItems = this.updatedEditedLineItems.filter(
            (item: any) => !item.isNewRow
        );
        this.updatemodifytariff(this.multipleCategorySelected);
        setTimeout(() => {
            this.shareClaimdataService.isShowDargMasterCatgoryData = false;
            this.activeItems = "";
            this.dragCatgorySelected = "";
        }, 500);
    }

    /** Generate a random pastel/light color in HSL */
    private randomLightColor(): string {
        const hue = Math.floor(Math.random() * 360); // 0–360 for all color hues
        const saturation = 60 + Math.random() * 20; // 60–80% for pleasant vividness
        const lightness = 75 + Math.random() * 15; // 75–90% keeps it light
        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    }

    mergecatergory() {
        this.shareClaimdataService.dragEnd$
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe((data: any) => {
                if (!this.dragCatgorySelected) {
                    this.shareClaimdataService.isshowUpdateTariff = false;
                    return;
                }
                const checkedItems = this.tariffDataList.filter(
                    (item: any) => item.checked
                );
                if ((checkedItems || []).length > 0) {
                    let tariffList = this.tariffDataList.map((item: any) =>
                        item.checked
                            ? {
                                ...item,
                                master_category: this.dragCatgorySelected,
                                checked: false,
                            }
                            : item
                    );
                    this.toggleActive(tariffList);
                } else {
                    const updatedargRow = this.shareClaimdataService.isDragSelectdedRow;
                    updatedargRow["master_category"] = this.dragCatgorySelected;
                    updatedargRow["checked"] = false;
                    this.toggleActive([updatedargRow]);
                }
                // this.editable.hideCustomText();
                this.activeItems = "";
                this.dragCatgorySelected = "";
                this.shareClaimdataService.isshowUpdateTariff = true;
            });
    }

    getCheckTableRow() {
        const trueCount = this.tariffDataList.filter((item: any) => item.checked);
        return trueCount;
    }

    addLineItemData(addRow: any[]) {
        addRow.forEach((row: any) => {
            const existingIndex = this.newLineItem.findIndex(
                (item: any) => item.row_id === row.row_id
            );
            if (existingIndex === -1) {
                // New row → push into both arrays
                this.tariffDataList.push(row);
                this.newLineItem.push(row);
            } else {
                // Existing row → update both arrays
                this.newLineItem[existingIndex] = { ...this.newLineItem[existingIndex], ...row };
                const tariffIndex = this.tariffDataList.findIndex(
                    (item: any) => item.row_id === row.row_id
                );
                if (tariffIndex !== -1) {
                    this.tariffDataList[tariffIndex] = { ...this.tariffDataList[tariffIndex], ...row };
                }
            }
        });
    }

    addedAfterDelete(addRow_id: any) {
        const removeFrom = (arr: any[]) => {
            const index = arr.findIndex(item => item.row_id === addRow_id);
            if (index !== -1) arr.splice(index, 1);
        };
        removeFrom(this.tariffDataList);
        removeFrom(this.newLineItem);
    }

    deletedLineItem(tariffDataList: any) {
        // debugger

        this.modalConfig = {
            title: "Delete Line Item",
            message: `Are you sure you want to delete the selected line item?`,
            confirmText: "Yes, Delete",
            cancelText: "No, Cancel",
            type: "warning",
            showCancelButton: true,
            showConfirmButton: true,
            closeOnConfirm: true,
            closeOnCancel: true,
        };

        this.buttons = [
            {
                text: 'Yes, Delete',
                type: 'primary',
                icon: 'add'
            },
            {
                text: 'No, Cancel',
                type: 'secondary',
                icon: 'close'
            }
        ];

        this.deletedLineItems = tariffDataList.filter((item: any) => item.checked);

        if (this.deletedLineItems.length == tariffDataList.length) {
            this.modalConfig = {
                title: "Delete Line Items",
                message: `At least one line item should be present. Click <strong>Proceed</strong> to add a line item.`,
                confirmText: "Proceed",
                cancelText: "Cancel",
                type: "warning",
                showCancelButton: true,
                showConfirmButton: true,
                closeOnConfirm: true,
                closeOnCancel: true,
            };

            this.buttons = [
                {
                    text: 'Proceed',
                    type: 'primary',
                    icon: 'add'
                },
                {
                    text: 'Cancel',
                    type: 'secondary',
                    icon: 'close'
                }
            ];
        }
        this.isShowConfirm = true;

        // this.deletedLineItems.push(...tariffDataList);
    }

    confirmClicked(type?: any) {

        if (type.button.text === "Proceed") {
            this.isShowConfirm = false;
            this.addTariffBtn.nativeElement.click();
            return
        }


        if (type.button.text === "Cancel") {
            this.isShowConfirm = false;
        } else {
            this.editedLineItems = [];
            this.saveTariffpage();
        }
        this.deletedLineItems = [];
        this.isShowConfirm = false;
    }

    closeModalBox() {
        this.deletedLineItems = [];
        this.isShowConfirm = false;
        this.modalConfig = {};
    }

    startDrag(event: MouseEvent) {
        const containerWidth = this.el.nativeElement
            .querySelector(".split-container")!
            .getBoundingClientRect().width;

    }

    @HostListener("document:mousemove", ["$event"])
    onMouseMove(e: MouseEvent) {

    }

    @HostListener("document:mouseup")
    onMouseUp() {

    }

    saveScrollPos() {
        const y = this.scrollDiv.nativeElement.scrollTop;
        this.billTariffService.setScroll(this.scrollKey, y);
    }

    restoreScrollPos() {
        setTimeout(() => {
            const savedY = this.billTariffService.getScroll(this.scrollKey);
            this.scrollDiv.nativeElement.scrollTop = savedY;
        }, 100);

    }

    selectTabDoc(event: MouseEvent, tab: string) {
        if (!this.claimData) {
            event.preventDefault();
            return;
        }
        this.selectedTabDoc = tab;
    }


    finalCalldeleteandAdd() {
        this.editedLineItems = [];
        this.deletedLineItems = [];
        this.saveTariffpage();
    }

    @HostListener('window:keydown', ['$event'])
    handleKeyDown(event: KeyboardEvent) {
        if (event.altKey && event.key.toLowerCase() === 'q') {
            event.preventDefault();
            this.isRestPdfMode = false;
            this.isFullPdfMode = !this.isFullPdfMode;
        }
        else if (event.altKey && event.key.toLowerCase() === 'a') {
            event.preventDefault();
            this.isRestPdfMode = true;
        }
    }
}
