import {Component, OnInit} from '@angular/core';
import {TableData} from "../../../core/models/response/table-data";
import {APP_CONSTANT} from "../../../core/constants/app-contants";
import {LoaderService} from "../../../core/services/loader.service";
import {RestService} from "../../../core/services/rest.service";
import {API_URL_CONSTANT} from "../../../core/constants/api-constants";
import {RestAPIResponse} from "../../../core/models/response/rest-api-response";
import {AlertService} from "../../../core/services/alert.service";
import {UserListResponse} from "./user-list-response";
import {DatePipe} from "@angular/common";
import {Router} from "@angular/router";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";

@Component({
    selector: 'app-user-dashboard',
    templateUrl: './user-dashboard.component.html',
    styleUrl: './user-dashboard.component.css',
    providers: [DatePipe]
})
export class UserDashboardComponent implements OnInit {
    addUserForm!: FormGroup;
    userListResponse: UserListResponse[] = [];

    constructor(private loaderService: LoaderService,
                private restService: RestService,
                private alertService: AlertService,
                private datePipe: DatePipe,
                private router: Router, private fb: FormBuilder) {
        this.getUserList();
    }

    ngOnInit(): void {
        this.addUserForm = this.fb.group({
            username: ['', [Validators.required, Validators.email]],
            corporate: ['', [Validators.required]],
        });
    }

    pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
    pageSize = 100;
    totalRecords = 0;
    selectedColumns: TableData[] = [];

    private getUserList(): void {
        this.loaderService.show('Loading User List...');
        this.restService.post(API_URL_CONSTANT.USER_LIST_URL, {}, true)
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        //this.userListResponse = response.data as UserListResponse[];
                        this.userListResponse = response.data.map((user: UserListResponse) => ({
                            ...user,
                            dateCreated: this.datePipe.transform(user.dateCreated, 'MMM dd, yyyy hh:mm a') || '',
                            dateUpdated: this.datePipe.transform(user.dateUpdated, 'MMM dd, yyyy hh:mm a') || ''
                        }));
                        this.loaderService.hide();
                    } else {
                        this.alertService.error('Failed to load user', this.alertService.options);
                        this.loaderService.hide();
                    }
                },
                error: (error: any) => {
                    this.alertService.error('Unauthorized');
                    this.loaderService.hide();
                    this.router.navigate(['/login']);
                }, complete: () => this.loaderService.hide()
            });

    }


    userListHeader: TableData[] = [
        {
            field: 'id',
            header: 'User ID',
            showHide: true,
            sortable: false,
            searchable: false,
            type: 'anchor',
            tooltip: true,
            footer: false,
            input: false,
            pattern: ''
        },
        {
            field: 'username',
            header: 'UserName',
            showHide: true,
            sortable: false,
            searchable: false,
            type: 'anchor',
            tooltip: true,
            footer: false,
            input: false,
            pattern: ''
        },
        {
            field: 'role',
            header: 'Role',
            showHide: true,
            sortable: false,
            searchable: false,
            type: 'anchor',
            tooltip: true,
            footer: false,
            input: false,
            pattern: ''
        }, {
            field: 'dateCreated',
            header: 'Date Created',
            showHide: true,
            sortable: false,
            searchable: false,
            type: 'anchor',
            tooltip: true,
            footer: false,
            input: false,
            pattern: ''
        }, {
            field: 'dateUpdated',
            header: 'Date Updated',
            showHide: true,
            sortable: false,
            searchable: false,
            type: 'anchor',
            tooltip: true,
            footer: false,
            input: false,
            pattern: ''
        }
    ]


    openAddUserModal(): void {
        const modalElement = document.getElementById('addUserModal');
        if (modalElement) {
            modalElement.style.display = 'block';
        }
    }

    closeAddUserModal(): void {
        const modalElement = document.getElementById('addUserModal');
        if (modalElement) {
            modalElement.style.display = 'none';
        }
        this.addUserForm.reset();
    }


    submitAddUserForm(): void {
        if (this.addUserForm.valid) {
            console.log(this.addUserForm.value);
            const requestBody = {
                username: this.addUserForm.get('username')?.value,
                corporateId: APP_CONSTANT.DEFAULT_COR_ID
            };
            this.loaderService.show('Adding User...');
            this.restService.post(API_URL_CONSTANT.REGISTER_USER_URL, requestBody, true)
                .subscribe({
                    next: (response: RestAPIResponse<any>) => {
                        if (response.success) {
                            this.alertService.success('User added successfully');
                            this.getUserList();
                        } else {
                            this.alertService.error('Failed to add user', this.alertService.options);
                        }
                    },
                    error: (error: any) => {
                        this.alertService.error('Failed to add user');
                        this.loaderService.hide();
                    }, complete: () => {
                        this.loaderService.hide();
                        this.closeAddUserModal();
                    }
                });
        }
    }


    protected readonly APP_CONSTANT = APP_CONSTANT;
}
