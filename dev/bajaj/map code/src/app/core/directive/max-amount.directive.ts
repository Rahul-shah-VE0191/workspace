import { Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appMaxAmount]'
})
export class MaxAmountDirective {

  constructor(private el: ElementRef) { }
  @Input('appMaxAmount') maxAmount: number = Infinity;

  @HostListener('input', ['$event'])
  onInput(event: Event) {
    const input = this.el.nativeElement as HTMLInputElement;
    let value = parseFloat(input.value);

    if (value > this.maxAmount) {
      input.value = this.maxAmount.toString();
      event.stopPropagation();
    }
  }
}
