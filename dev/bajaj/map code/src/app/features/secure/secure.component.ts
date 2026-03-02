import { Component } from '@angular/core';
import {PushNotificationService} from "../../core/services/push-notification.service";
import { MenuService } from '../../core/services/menu.service';

@Component({
  selector: 'app-secure',
  templateUrl: './secure.component.html',
  styleUrl: './secure.component.css'
})
export class SecureComponent {
  message: any;
  isShowSideBar:boolean = false;

  constructor(private pushService: PushNotificationService,
    private menuService:MenuService
  ) {
    //console.log('Secure Component created');
  }

  toggleSideBar(){
    this.isShowSideBar = !this.isShowSideBar;
    this.menuService.isShowtopLogo = !this.isShowSideBar;

  }
}
