import {Component, OnDestroy, OnInit} from '@angular/core';
import {TranslateService} from "@ngx-translate/core";

@Component({
  selector: 'app-chat-box',
  templateUrl: './chat-box.component.html',
  styleUrl: './chat-box.component.css'
})
export class ChatBoxComponent implements OnInit, OnDestroy {
  myChatform = false;

  constructor( ) {

  }

  ngOnInit(): void {
  }




  openForm() {
    this.myChatform = true;
  }

  closeForm() {
    this.myChatform = false;
  }

  ngOnDestroy(): void {
  }


}
