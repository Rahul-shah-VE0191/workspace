import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { DataService } from "../../../../core/services/claimDetails-Service";
import { KeyValue } from '@angular/common';
import { ClaimStages } from '../../../../core/models/claim/claim-stages.enum';
import { LoaderService } from '../../../../core/services/loader.service';
import { AlertService } from '../../../../core/services/alert.service';
import { Subject, takeUntil } from 'rxjs';
import { ClaimDetailsService } from '../../../../core/services/claim-details.service';
import { RestAPIResponse } from '../../../../core/models/response/rest-api-response';
import { ActivatedRoute, Router } from '@angular/router';
import { ShareClaimdataService } from '../../../../core/services/claim/share-claimdata.service';
import { APP_ROUTE_CONSTANT } from '../../../../core/constants/app-route-constants';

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
    claimId: any;  
    @Input() claimData:any;
    private ngUnsubscribe = new Subject<void>();
    constructor(private dataService: DataService,
        private claimDetailservice: ClaimDetailsService,
        private loaderService: LoaderService,
        private activatedRoute: ActivatedRoute,
        private alertService: AlertService,
        private router: Router,
         public shareClaimdataService:ShareClaimdataService) {
    }

    ngOnInit(): void {
        this.claimId = this.activatedRoute.snapshot.params['claimId'];
        this.dataService.getClaimDetailsData().subscribe(data => {
            if (data) {
                this.claimDocumentList = data.claimDocumentMaster;             
                if (this.claimDocumentList.length > 0) {
                    this.pdfLoad(this.claimDocumentList[0].preSignedUrl, 'PRE_AUTH', "0.0", this.claimDocumentList[0].fileName);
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

    async pdfLoad(url: any, selectedTab: string, eleId: string, fileName: string) {
        if (!url) return;

        try {
            this.fileUrl = url;
            this.selectedTab = selectedTab;
            this.selectedIndex = eleId;
            this.fileName = fileName;
        } catch (error) {
            console.error('Failed to load PDF:', error);
        }
    }


    submitAdjudicationData(event: any) {
        
        this.loaderService.show('Submitting Adjudication Data...');
        const requestPayload = { ...event, intimationNumber: this.claimData?.intimationNumber };
        this.claimDetailservice.saveAdjudicationData(requestPayload)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.alertService.success('Claim Submitted Successfully', this.alertService.options);
                        this.router.navigate([APP_ROUTE_CONSTANT.DEFAULT_ROUTE])

                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                    }
                },
                error: (error: any) => {                
                    this.alertService.error(error, this.alertService.options);
                    console.error('API Error:', error);
                    this.loaderService.hide();

                },
                complete: () => {
                    this.loaderService.hide();

                }
            });
    }

    ngOnDestroy(): void {
    }

    customOrder = (a: KeyValue<ClaimStages, any>, b: KeyValue<ClaimStages, any>): number => {
        const order = this.keyList;
        return order.indexOf(a.key) - order.indexOf(b.key);
    };

}
