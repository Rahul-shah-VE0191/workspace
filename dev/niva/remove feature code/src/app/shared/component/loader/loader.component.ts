import {Component, OnDestroy, OnInit} from '@angular/core';
import {LoaderService} from "../../../core/services/loader.service";

@Component({
  selector: 'app-loader',
  templateUrl: './loader.component.html',
  styleUrl: './loader.component.css'
})
export class LoaderComponent implements OnInit, OnDestroy{

  constructor(private loadingService: LoaderService) {
  }
  isLoading: boolean = false;
  submitSuccessfulImgPopUp = false;
  loadingMessage: string = '';
  loadingImgMessage: string = '';
  ngOnInit(): void {
    this.loadingService.loading$.subscribe((loading: boolean) => {
      this.isLoading = loading;

    });
    this.loadingService.message$.subscribe((message: string) => {
      this.loadingMessage = message;
    });
    this.loadingService.loadingImg$.subscribe((loading: boolean) => {
      this.submitSuccessfulImgPopUp = loading;

    });
    this.loadingService.messageImg$.subscribe((message: string) => {
      this.loadingImgMessage = message;
    });
  }


  closeSubmitSuccessfullyImg() {
    this.submitSuccessfulImgPopUp = false;
  }

  ngOnDestroy(): void {
  }
}
