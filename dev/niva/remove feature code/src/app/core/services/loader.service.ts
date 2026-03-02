import {Injectable} from '@angular/core';
import {BehaviorSubject} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class LoaderService {
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private messageSubject = new BehaviorSubject<string>('Loading...');
  private loadingImgSubject = new BehaviorSubject<boolean>(false);
  private ImgmessageSubject = new BehaviorSubject<string>('Loading...');
  public loading$ = this.loadingSubject.asObservable();
  public message$ = this.messageSubject.asObservable();
  public loadingImg$ = this.loadingImgSubject.asObservable();
  public messageImg$ = this.ImgmessageSubject.asObservable();
  private triggerAnnotationScroll = new BehaviorSubject<any>(null);
  triggerAnnotationScroll$ = this.triggerAnnotationScroll.asObservable();
  show(message: string) {
    this.messageSubject.next(message);
    this.loadingSubject.next(true);
  }
  showImgLoader(message: string) {
    this.ImgmessageSubject.next(message);
    this.loadingImgSubject.next(true);
  }

  hide() {
    this.loadingSubject.next(false);
    this.loadingImgSubject.next(false);
  }

   setAnnotationScroll(data: any) {
    this.triggerAnnotationScroll.next(data);
  }
}
