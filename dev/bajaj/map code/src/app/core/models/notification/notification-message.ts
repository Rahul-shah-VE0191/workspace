import {NotificationType} from "./notification-type";

export interface NotificationMessage {
    notificationType: NotificationType;
    message: string;
}
