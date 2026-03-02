import {Component} from '@angular/core';
import {NotificationService} from "../../../../core/services/notification.service";

@Component({
    selector: 'app-notification',
    templateUrl: './notification.component.html',
    styleUrl: './notification.component.css'
})
export class NotificationComponent {
    messages: string = '';

    constructor(private notificationService: NotificationService) {
    }

    ngOnInit() {
        this.notificationService.subscribeToNotifications();
    }

    ngOnDestroy() {
        this.notificationService.disconnect();
    }
}
