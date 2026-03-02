import {Injectable} from '@angular/core';
import {AngularFireMessaging} from '@angular/fire/compat/messaging';
import {BehaviorSubject} from 'rxjs';
import {RestService} from "./rest.service";
import {API_URL_CONSTANT} from "../constants/api-constants";

@Injectable({
    providedIn: 'root'
})
export class PushNotificationService {
    currentMessage = new BehaviorSubject({});

    constructor(private restService: RestService) {
        //
    }
}
