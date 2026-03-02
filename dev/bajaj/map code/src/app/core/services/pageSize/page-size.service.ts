import { HostListener, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PageSizeService {

// reactive width so multiple components can subscribe if needed
  private leftWidthSource = new BehaviorSubject<number>(1100);
  leftWidth$ = this.leftWidthSource.asObservable();

  minLeft = 500;
  minRight = 100;

  private dragging = false;
  private startX = 0;
  private startWidth = 0;
  private containerWidth = 0;

  /** Call when drag starts */
  startDrag(event: MouseEvent, containerWidth: number) {
    this.dragging = true;
    this.startX = event.clientX;
    this.startWidth = this.leftWidthSource.value;
    this.containerWidth = containerWidth;
    event.preventDefault();
    
  }

  /** Call on mousemove */
  onDrag(event: MouseEvent) {
    if (!this.dragging) return;
    const delta = event.clientX - this.startX;
    const newWidth = this.startWidth + delta;

    if (
      newWidth >= this.minLeft &&
      this.containerWidth - newWidth >= this.minRight
    ) {
      this.leftWidthSource.next(newWidth);
    }
  }

  /** Call on mouseup */
  stopDrag() {
    this.dragging = false;
  }
}
