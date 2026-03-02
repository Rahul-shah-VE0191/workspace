import {Component, OnDestroy, OnInit, Output, EventEmitter, Input} from '@angular/core';
import {FormBuilder, FormControl, FormGroup} from '@angular/forms';
import {AlertService} from "../../../../core/services/alert.service";
import {MatTableDataSource} from "@angular/material/table";
import {ClaimListResponse} from "../../../../core/models/claim/claim-list-response";
import {DataService} from "../../../../core/services/claimDetails-Service";
import { debounceTime, distinctUntilChanged, filter } from 'rxjs';

@Component({
    selector: 'app-advanced-search',
    templateUrl: './advanced-search.component.html',
    styleUrls: ['./advanced-search.component.css']
})
export class AdvancedSearchComponent implements OnInit, OnDestroy {
    @Output() dateRangeChange = new EventEmitter<{ startDate: Date; endDate: Date }>();
    @Output() searchClaimData = new EventEmitter<{
        searchType: string;
        searchTerm: string;
        startDate: Date | null;
        endDate: Date | null
    }>();
    @Output() sendSearchData = new EventEmitter<string>();
    @Output() filterChange = new EventEmitter<string>();
    @Input() claimList: ClaimListResponse[] | undefined;

    @Input() claimStartDate: any;
    @Input() claimEndDate: any;

    claimSearchForm: FormGroup;
    dataSource: MatTableDataSource<ClaimListResponse>;

    readonly claimDataRange = new FormGroup({
        start: new FormControl<Date | null>(null),
        end: new FormControl<Date | null>(null),
    });

    constructor(private formBuilder: FormBuilder, private alertService: AlertService, private dataService: DataService,) {
        this.claimSearchForm = this.formBuilder.group({
            searchType: ['all'],
            searchTerm: ['']
        });
        this.dataSource = new MatTableDataSource<ClaimListResponse>();
    }

    ngOnInit(): void {

        this.dataService.getClaimDataSet().subscribe(data => {
            if (data) {
                this.claimStartDate = data.startDate;
                this.claimEndDate = data.endDate;
            }
        });


        this.claimDataRange.valueChanges.subscribe(value => {
            if (value.start) {
                const startDate = new Date(value.start);
                const maxEndDate = new Date(startDate);
                maxEndDate.setDate(startDate.getDate() + 30);

                if (value.end) {
                    const endDate = new Date(value.end);
                    if (endDate > maxEndDate) {
                        this.claimDataRange.patchValue({end: null}, {emitEvent: false});
                        this.alertService.error('Select between 30 days', this.alertService.options);
                    }
                }
            }

            if (value.start && value.end) {
                this.dateRangeChange.emit({startDate: value.start, endDate: value.end});
            }
        });

        this.onSearchChange();
    }

    getClaimDataList(): void {
        const {searchType, searchTerm} = this.claimSearchForm.value;
        const startDate = this.claimDataRange.value.start;
        const endDate = this.claimDataRange.value.end;
        this.searchClaimData.emit({searchType, searchTerm, startDate: startDate ?? null, endDate: endDate ?? null});
    }

    ngOnDestroy(): void {
    }

    onSearchTypeFilterChange($event: Event) {
        $event.preventDefault();
        if (this.claimSearchForm.get('searchType')?.value === 'all') {
            this.claimSearchForm.patchValue({searchTerm: ''});
            this.getClaimDataList();
        }
    }

    onSearchChange() {
       this.claimSearchForm.get('searchTerm')!.valueChanges
      .pipe(
        debounceTime(300), // wait 300ms after last keypress
        distinctUntilChanged()// only if value actually changed       
      )
      .subscribe(value => {
        if(this.claimSearchForm.get('searchType')?.value === 'all'){
          this.sendSearchData.emit(value);
        }
      });
    }
}
