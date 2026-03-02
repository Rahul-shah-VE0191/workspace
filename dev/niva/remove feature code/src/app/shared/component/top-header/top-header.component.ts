import {Component, OnDestroy, OnInit} from '@angular/core';
import {APP_CONSTANT} from "../../../core/constants/app-contants";
import {TranslateService} from "@ngx-translate/core";
import {AuthService} from "../../../core/services/auth.service";
import { MenuService } from '../../../core/services/menu.service';
import { Router } from '@angular/router';

interface Language {
  code: string;
  name: string;
  flag: string;
}

@Component({
  selector: 'app-top-header',
  templateUrl: './top-header.component.html',
  styleUrl: './top-header.component.css'
})
export class TopHeaderComponent implements OnInit, OnDestroy{
  sideMenuPopUp = false;

  userEmail: string | null = null;

  languages: any[] = [
    { code: 'en',  name: 'English', flag: 'assets/images/flag_english.svg'},
    { code: 'hi', name: 'हिन्दी | Hindi', flag: 'assets/images/flag_india.svg'},
    { code: 'tu', name: 'తెలుగు | Telugu', flag: 'assets/images/flag_india.svg'},
    { code: 'ta', name: 'தமிழ் | Tamil', flag: 'assets/images/flag_india.svg'},
    { code: 'gu', name: 'ગુજરાતી | Gujarat', flag: 'assets/images/flag_india.svg'},
    { code: 'panj', name: 'ਪੰਜਾਬੀ | Punjabi', flag: 'assets/images/flag_india.svg'},
    { code: 'ma', name: 'मराठी | Marathi ', flag: 'assets/images/flag_india.svg'}
  ];
  selectedLanguage = this.languages[0];


  ngOnInit() {
    this.userEmail = localStorage.getItem(APP_CONSTANT.USER_EMAIL_TEXT);
  }

  constructor( private translate: TranslateService, 
    private router:Router,
    public menuService:MenuService,private authService: AuthService) {
    this.translate.setDefaultLang('en');
    this.selectedLanguage = this.languages[0];
  }

  switchLanguage(language: string) {
    this.translate.use(language);
  }

  selectLanguage(language: { name: string; flag: string; code:string }) {
    this.selectedLanguage = language;
    this.switchLanguage(language.code);
  }

  logout() {
    this.authService.logout();
  }

  isLocked() {
    this.sideMenuPopUp = true;
  }
  closeSideMenuPopUp() {
    this.sideMenuPopUp = false;
  }

     navigateClaim() {
        if (this.authService.getUserRole() === APP_CONSTANT.IFRAME_USER) {
            alert('Unauthorized users are not permitted to access or view the Claim List.');
        } else {
            this.router.navigate(['/secure/claim']);
        }
    }

  ngOnDestroy(): void {
  }

}
