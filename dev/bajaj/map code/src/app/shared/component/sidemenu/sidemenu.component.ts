import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from "rxjs";
import { RestAPIResponse } from "../../../core/models/response/rest-api-response";
import { MenuService } from "../../../core/services/menu.service";
import { MenuResponse } from "../../../core/models/login/menu-response";
import { LoaderService } from "../../../core/services/loader.service";
import { APP_CONSTANT } from "../../../core/constants/app-contants";
import { environment } from "../../../../environments/environment";
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { AlertService } from '../../../core/services/alert.service';

@Component({
    selector: 'app-sidemenu',
    templateUrl: './sidemenu.component.html',
    styleUrl: './sidemenu.component.css'
})
export class SidemenuComponent implements OnInit, OnDestroy {
    private ngUnsubscribe = new Subject<void>();
    menuListData: MenuResponse[] | undefined;
    subMenuMap = new Map();
    sideMenuPopUp = false;
    isSidebarOpen = true;
    loggedin_userrole: any = null;
    APP_CONSTANT = APP_CONSTANT;
    constructor(private loaderService: LoaderService,
        public authService: AuthService,
        private router: Router,
        private alertService: AlertService,
        public menuService: MenuService) {
        this.loggedin_userrole = localStorage.getItem(APP_CONSTANT.USER_ROLE);
    }

    ngOnInit(): void {
        // this.getSideMenuList();
    }

    // private getSideMenuList(): any {
    //     this.menuService.getMenuList()
    //         .pipe(takeUntil(this.ngUnsubscribe))
    //         .subscribe({
    //             next: (response: RestAPIResponse<any>) => {
    //                 if (response.success) {
    //                     this.menuListData = response.data as MenuResponse[];
    //                     this.prepareSubMenuMap();
    //                 }
    //             }, error: (error: any) => {
    //
    //             }, complete: () => this.loaderService.hide()
    //         });
    // }
    private prepareSubMenuMap() {
        if (this.menuListData) {
            this.menuListData.forEach((mainMenu: { id: any; menuText: any; }) => {
                if (this.menuListData) {
                    this.menuListData.forEach((subMenu: { parentMenuId: any; }) => {
                        if (mainMenu.id === subMenu.parentMenuId) {
                            if (this.subMenuMap.has(mainMenu.menuText)) {
                                this.subMenuMap.get(mainMenu.menuText).push(subMenu);
                            } else {
                                this.subMenuMap.set(mainMenu.menuText, [subMenu]);
                            }
                        }
                    })
                }
            });
        }
        // console.log(this.subMenuMap);
    }

    isLocked(menuItem: any) {
        this.sideMenuPopUp = true;
    }

    closeSideMenuPopUp() {
        this.sideMenuPopUp = false;
    }
    toggleSidebar() {
        this.isSidebarOpen = !this.isSidebarOpen;
    }
    navigateClaim() {
        if (this.authService.getUserRole() === APP_CONSTANT.IFRAME_USER) {
           
            this.alertService.error('Unauthorized users are not permitted to access or view the Claim List.', this.alertService.options);
        } else {
            this.router.navigate(['/secure/claim']);
        }
    }

    ngOnDestroy(): void {
    }

    protected readonly environment = environment;
}
