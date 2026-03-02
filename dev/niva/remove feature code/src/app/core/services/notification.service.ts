import {Injectable, NgZone} from '@angular/core';
import {environment} from "../../../environments/environment";
import {Subject} from "rxjs";
import {NotificationMessage} from "../models/notification/notification-message";

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private eventSource: EventSource | null = null;
    public notificationSubject = new Subject<NotificationMessage>();

    constructor(private zone: NgZone) {
    }

    subscribeToNotifications() {
        /*const AUTH_TOKEN = localStorage.getItem('jwtToken') || '';
        if (!this.eventSource) {
            this.eventSource = new EventSource(`${environment.apiUrl}/api/v1/notifications/subscribe?token=${encodeURIComponent(AUTH_TOKEN)}`, {
                withCredentials: true
            });

            this.eventSource.onmessage = (event) => {
                this.zone.run(() => {
                    // onMessage(event.data);
                    const message: NotificationMessage = JSON.parse(event.data);
                    console.log(`Message Received: ${message}`);
                    this.notificationSubject.next(message);
                });
            };

            this.eventSource.onerror = (error) => {
                console.error('SSE error:', error);
                this.eventSource?.close();
            };
        }*/
    }

    disconnect() {
        this.eventSource?.close();
    }
}
