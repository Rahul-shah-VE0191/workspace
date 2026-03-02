import {Component, OnDestroy, OnInit, ViewChild, ElementRef} from '@angular/core';
import {
    ALL_ENTITY_DATA,
    ENTITY_LIST,
    RULE_KEY_LIST
} from "../../../../core/constants/data_contants";
import {DataService} from "../../../../core/services/claimDetails-Service";
import {MedicalAdmissibilityResponse} from "../../../../core/models/claimDetails/medicalAdmissibility-response";
import {Annotation} from '../../../../core/services/pdfannotation.service';

import {Subject} from "rxjs";
import {ClaimDetailsResponse} from "../../../../core/models/claimDetails/claimDetails-response";

@Component({
    selector: 'app-medical-admissibility',
    templateUrl: './medical-admissibility.component.html',
    styleUrl: './medical-admissibility.component.css'
})
export class MedicalAdmissibilityComponent implements OnInit, OnDestroy {
    @ViewChild('pdfIframe', {static: false}) pdfIframe!: ElementRef<HTMLIFrameElement>;
    pdfurl: string = '';
    docAvailable: boolean = false;
    private ngUnsubscribe = new Subject<void>();
    selectedIndex = 0;
    mainIndex = 0;
    fileName: string = '';
    claimDetailsList: any;
    vneuronData: MedicalAdmissibilityResponse = {} as MedicalAdmissibilityResponse;
    vneuronProcedureCode: string = '';
    nonEmptyRuleList: string[] = [];
    ruleKeyList = RULE_KEY_LIST;
    allEntityData = ALL_ENTITY_DATA
    entityData: any[] = [];
    ruleId: string = '';
    entityList = ENTITY_LIST;
    annotations: Annotation[] = [];
    show: boolean = true;
    selected: any
    lineItemClickEvent = new Subject<any>();

    constructor(private dataService: DataService) {

    }

    ngOnInit(): void {
        this.dataService.getClaimDetailsData().subscribe(data => {
            if (data) {
                this.claimDetailsList = data;
                if (this.claimDetailsList) {
                    this.setVneuronData(this.claimDetailsList);
                }
            }
        });
    }

    setVneuronData(claimDetailsList: ClaimDetailsResponse) {
        this.vneuronData = claimDetailsList.vneuronResponseDTO;
        this.vneuronProcedureCode = this.vneuronData.procedureCodes[0];
        this.nonEmptyRuleList = this.buildNonEmptyRuleList();
        this.entityData = this.allEntityData.filter(data => this.nonEmptyRuleList.includes(data.id));
        const adjDetails = this.getAdjudicationDetails();
        this.ruleId = adjDetails?.ruleId || null;
        this.populateEntityDataAccordions(adjDetails);
        this.setClaimDetailsDropdown();
        this.generateHighlightAnnotations(
            adjDetails?.procedures ||
            adjDetails?.diagnoses ||
            adjDetails?.document ||
            adjDetails?.evidence ||
            []
        );

        this.setPdfAttributes(adjDetails);
    }

    private buildNonEmptyRuleList(): string[] {
        const list = ['claimDetails'];
        this.ruleKeyList.forEach(ruleKey => {
            if (this.hasAdjudicationDetail(ruleKey)) {
                list.push(ruleKey);
            }
        });
        return list;
    }

    private hasAdjudicationDetail(ruleKey: string): boolean {
        return !!(
            this.vneuronData?.adjudicationDetails?.[this.vneuronProcedureCode]?.[ruleKey]
        );
    }

    private getAdjudicationDetails(): any {
        return this.vneuronData?.adjudicationDetails?.[this.vneuronProcedureCode] || null;
    }

    private populateEntityDataAccordions(adjDetails: any): void {
        this.entityList.forEach(entity => {
            if (!this.nonEmptyRuleList.includes(entity.listId)) return;

            const detailList = adjDetails?.[entity.id] || [];

            const foundList = detailList.filter((d: any) => d?.found);

            let accordionData = foundList.length > 0
                ? foundList
                : detailList.slice(0, 1).map((d: any) => ({
                    name: d?.remarks || entity.notFoundText
                }));

            this.entityData = this.entityData.map(data =>
                data.id === entity.listId
                    ? {...data, accordionData, color: ''}
                    : data
            );
        });
    }

    private setClaimDetailsDropdown(): void {
        const adjudication = this.vneuronData?.adjudicationDetails?.[this.vneuronProcedureCode];
        const documents = this.vneuronData?.documents || [];

        const hasDocument =
            adjudication?.procedures?.[0]?.documentUrl ||
            adjudication?.diagnoses?.[0]?.documentUrl ||
            adjudication?.document?.[0]?.documentUrl ||
            adjudication?.evidence?.[0]?.documentUrl ||
            documents.length > 0;

        if (!hasDocument) return;

        const claimDetailsDropdown = documents.map((doc: any, i: number) => ({
            name: `${i + 1}. ${doc.fileName || 'Document'} PDF`,
            documentUrl: doc.original_document_url,
            docAvailable: doc.docAvailable,
        }));

        if (!claimDetailsDropdown.length) return;

        const claimDetailsEntity = this.entityData.find(data => data.id === 'claimDetails');
        const proceduresEntity = this.entityData.find(data => data.id === 'procedures');
        const diagnosesEntity = this.entityData.find(data => data.id === 'diagnoses');
        const documentsEntity = this.entityData.find(data => data.id === 'document');
        const evidenceEntity = this.entityData.find(data => data.id === 'evidence');

        if (claimDetailsEntity && proceduresEntity && diagnosesEntity && documentsEntity && evidenceEntity) {
            const firstDoc = documents[0];

            if (firstDoc?.original_document_url && firstDoc?.fileName && firstDoc?.docAvailable) {
                claimDetailsEntity.accordionData = claimDetailsDropdown;
            }

            const allEntities = [proceduresEntity, diagnosesEntity, documentsEntity, evidenceEntity];

            allEntities.forEach(entity => {
                entity.accordionData?.forEach((item: any) => {
                    item.documentUrl ??= firstDoc.original_document_url;
                    item.fileName ??= firstDoc.fileName;
                });
            });

            setTimeout(() => {
                claimDetailsDropdown.forEach((_, i: number) => {
                    const iconElement = document.getElementById(`pdf-icon-${i}`);
                    iconElement?.addEventListener('click', () => {
                        // Add your PDF logic here
                    });
                });
            }, 0);
        }
    }

    private setPdfAttributes(adjDetails: any): void {
        if (!this.vneuronData) return;
        if (adjDetails.procedures?.[0]?.documentUrl && adjDetails.procedures?.[0]?.filename) {
            this.updatePdfAttributes(adjDetails.procedures[0].documentUrl, 0, adjDetails.procedures[0].filename, 0, adjDetails.procedures[0].docAvailable).then(r => console.log(r));
        } else if (adjDetails.diagnoses?.[0]?.documentUrl && adjDetails.diagnoses?.[0]?.filename) {
            this.updatePdfAttributes(adjDetails.diagnoses[0].documentUrl, 0, adjDetails.diagnoses[0].filename, 0, adjDetails.procedures[0].docAvailable).then(r => console.log(r));
        } else if (adjDetails.evidence?.[0]?.documentUrl && adjDetails.evidence?.[0]?.filename) {
            this.updatePdfAttributes(adjDetails.evidence[0].documentUrl, 0, adjDetails.evidence[0].filename, 0, adjDetails.procedures[0].docAvailable).then(r => console.log(r));
        } else if (adjDetails.document?.[0]?.documentUrl && adjDetails.document?.[0]?.filename) {
            this.updatePdfAttributes(adjDetails.document[0].documentUrl, 0, adjDetails.document[0].filename, 0, adjDetails.procedures[0].docAvailable).then(r => console.log(r));
        } else if (
            this.vneuronData.documents?.[0]?.original_document_url && this.vneuronData.documents?.[0]?.fileName && this.vneuronData.documents?.[0]?.docAvailable
        ) {
            this.updatePdfAttributes(this.vneuronData.documents[0].original_document_url, 0, this.vneuronData.documents[0].fileName, 0, this.vneuronData.documents[0].docAvailable).then(r => console.log(r));
        }
    }

    generateHighlightAnnotations(annotationData: any): void {
        if (!Array.isArray(annotationData)) {
            console.error('annotationData is not an array:', annotationData);
            return;
        }

        const annotationElemKeysArr = ['procedures', 'diagnoses', 'document', 'evidence'];
        let transformedAnnotations: any[] = [];

        annotationElemKeysArr.forEach((annotationElemKey) => {
            const annotationDataReceived = this.claimDetailsList?.vneuronResponseDTO?.adjudicationDetails?.[this.vneuronProcedureCode]?.[annotationElemKey];

            if (!Array.isArray(annotationDataReceived) || annotationDataReceived.length === 0) {
                console.warn(`No annotation data found for ${annotationElemKey}`);
                return;
            }

            const transformed = annotationDataReceived
                .filter((item: any) => item.found === true)
                .map((item: any) => {
                    return {
                        x: (item.x / item.pageWidth) * item.pageWidth, // Normalize x-coordinate
                        y: item.pageHeight - (item.y + item.height),  // Correct y-position inversion
                        pageIndex: item.pageNumber ? item.pageNumber - 1 : 0, // Ensure page index starts from 0
                        width: item.width,
                        height: item.height,
                        pageHeight: item.pageHeight,
                        pageWidth: item.pageWidth,
                        found: item.found,
                        documentUrl: item.documentUrl,
                        name: item.name,
                    };
                });


            transformedAnnotations = [...transformedAnnotations, ...transformed];

        });

        this.annotations = transformedAnnotations;
    }

    async updatePdfAttributes(url: string, index: any, fileName: string, mainIndex: number, docAvailable: boolean): Promise<void> {
        this.selectedIndex = index.pageNumber;
        this.mainIndex = mainIndex;
        this.pdfurl = url;
        this.fileName = fileName;
        this.docAvailable = docAvailable;
    }

    onMenuClick(
        url: string,
        docAvailable: boolean,
        subIndex: number,
        mainIndex: number,
        event: Event
    ): void {
        this.selectedIndex = subIndex;
        this.mainIndex = mainIndex;
        this.pdfLoad(url, docAvailable, subIndex, mainIndex).then(r => r);
        this.lineItemClickEvent.next({pageIndex: this.selectedIndex});
    }

    async pdfLoad(url: string, docAvailable: boolean, index: any, mainIndex: number): Promise<void> {
        this.selectedIndex = index.pageNumber;
        this.mainIndex = mainIndex;
        this.pdfurl = url;
        this.docAvailable = docAvailable;
    }

    /*onMenuClick(
        url: string,
        subIndex: number,
        mainIndex: number,
        event: Event
    ): void {
        if (url) {
            this.lineItemClickEvent.next({pageIndex: this.selectedIndex});
            this.updatePdfAttributes(url, {pageNumber: subIndex + 1}, this.fileName, mainIndex)
                .then(() => {
                    if (this.pdfIframe && this.pdfIframe.nativeElement) {
                        this.pdfIframe.nativeElement.scrollIntoView({behavior: 'smooth'});
                    }
                });
        }
    }*/

    ngOnDestroy(): void {
        this.ngUnsubscribe.next();
        this.ngUnsubscribe.complete();
    }
}

