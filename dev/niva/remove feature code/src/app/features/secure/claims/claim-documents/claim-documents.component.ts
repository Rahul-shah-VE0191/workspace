import {Component, OnDestroy, OnInit} from '@angular/core';
import {DomSanitizer, SafeResourceUrl} from "@angular/platform-browser";
import {DataService} from "../../../../core/services/claimDetails-Service";
import {KeyValue} from '@angular/common';
import {ClaimStages} from '../../../../core/models/claim/claim-stages.enum';

@Component({
    selector: 'app-claim-documents',
    templateUrl: './claim-documents.component.html',
    styleUrl: './claim-documents.component.css'
})

export class ClaimDocumentsComponent implements OnInit, OnDestroy {
    selectedIndex: string = "0.0";
    selectedTab: string = "PRE_AUTH";
    claimDocumentList: any;
    keyList = Object.keys(ClaimStages);
    valueList = Object.values(ClaimStages);
    fileUrl: string = '';
    fileName: string = '';
    docAvailable: boolean = false;

    constructor(private dataService: DataService) {
    }

    ngOnInit(): void {
        this.dataService.getClaimDetailsData().subscribe(data => {
            if (data) {
                this.claimDocumentList = data.claimDocumentMaster;
                if (this.claimDocumentList.length > 0) {
                    this.pdfLoad(this.claimDocumentList[0].preSignedUrl, 'PRE_AUTH', "0.0", this.claimDocumentList[0].fileName,this.claimDocumentList[0].docAvailable);
                }
                this.claimDocumentList = data.claimDocumentMaster.reduce((acc: any, item: any) => {
                    const key = item.stage;
                    if (!acc[key]) {
                        acc[key] = [];
                    }
                    acc[key].push(item);
                    return acc;
                }, {} as Record<string, typeof data.claimDocumentMaster>);
            }
        });


    }

    selectAccordian(selectedTab: string) {
        this.selectedTab = selectedTab;
    }

    async pdfLoad(url: any, selectedTab: string, eleId: string, fileName: string,docAvailable: boolean) {
        if (!url) return;

        try {
            this.fileUrl = url;
            this.selectedTab = selectedTab;
            this.selectedIndex = eleId;
            this.fileName = fileName;
            this.docAvailable=docAvailable;
        } catch (error) {
            console.error('Failed to load PDF:', error);
        }
    }

    ngOnDestroy(): void {
    }

    customOrder = (a: KeyValue<ClaimStages, any>, b: KeyValue<ClaimStages, any>): number => {
        const order = this.keyList;
        return order.indexOf(a.key) - order.indexOf(b.key);
    };

}
