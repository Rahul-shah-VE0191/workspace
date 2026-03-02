import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private modalCloseSubject = new Subject<boolean>();
  modalClose:boolean=true;
  modalClose$: Observable<boolean> = this.modalCloseSubject.asObservable();

  constructor() { }

  closeModal(): void {
    this.modalClose = false;
    this.modalCloseSubject.next(false);
  }

  destroy(): void {
    this.modalCloseSubject.complete();
  }
}
