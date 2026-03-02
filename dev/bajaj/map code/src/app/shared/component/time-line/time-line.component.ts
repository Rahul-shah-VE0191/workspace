import {Component, Input, OnDestroy, OnInit} from '@angular/core';

@Component({
    selector: 'app-time-line',
    templateUrl: './time-line.component.html',
    styleUrl: './time-line.component.css'
})
export class TimeLineComponent implements OnInit, OnDestroy {

    @Input() timelineItems: Array<{ date: string; time: string; direction: string; status: string; }> = [];
    @Input() currentStatus: string | undefined;


    ngOnInit(): void {
    }

    getCurrentStatusIndex(): number {
        return this.timelineItems.findIndex(item => item.status === this.currentStatus);
    }

    getFilteredTimelineItems() {
        const currentIndex = this.getCurrentStatusIndex();
        if (currentIndex === -1) return [];
        return this.timelineItems.slice(0, currentIndex + 1).reverse();
    }

    isCurrentStatus(item: { status: string }) {
        return item.status === this.currentStatus;
    }


    ngOnDestroy(): void {
    }
}
