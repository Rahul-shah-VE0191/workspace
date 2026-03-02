import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="getCardClasses()">
      <div class="card-shine"></div>
      <div class="card-header" *ngIf="title || hasHeaderContent">
        <h3 class="card-title" *ngIf="title">{{ title }}</h3>
        <ng-content select="[slot=header]"></ng-content>
      </div>
      <div class="card-content">
        <ng-content></ng-content>
      </div>
      <div class="card-footer" *ngIf="hasFooterContent">
        <ng-content select="[slot=footer]"></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .card {
      position: relative;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-radius: 20px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      overflow: hidden;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      transform-style: preserve-3d;
    }
    
    .card-shine {
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: linear-gradient(
        45deg,
        transparent,
        rgba(255, 255, 255, 0.1),
        transparent
      );
      transform: rotate(45deg);
      transition: transform 0.6s ease;
      pointer-events: none;
    }
    
    .card:hover {
      transform: translateY(-8px) rotateX(2deg);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
      border-color: rgba(255, 255, 255, 0.3);
    }
    
    .card:hover .card-shine {
      transform: rotate(45deg) translate(50%, 50%);
    }
    
    .card-header {
      position: relative;
      padding: 24px 24px 0;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.1),
        rgba(255, 255, 255, 0.05)
      );
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .card-title {
      margin: 0 0 16px 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--text-inverse);
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    
    .card-content {
      position: relative;
      padding: 24px;
      color: var(--text-inverse);
    }
    
    .card-footer {
      position: relative;
      padding: 0 24px 24px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      margin-top: 16px;
      padding-top: 16px;
      background: linear-gradient(
        180deg,
        transparent,
        rgba(255, 255, 255, 0.05)
      );
    }
    
    .card-compact .card-header,
    .card-compact .card-content,
    .card-compact .card-footer {
      padding: 16px;
    }
    
    .card-large .card-header,
    .card-large .card-content,
    .card-large .card-footer {
      padding: 32px;
    }
    
    /* Add subtle animation */
    .card {
      animation: cardFloat 6s ease-in-out infinite;
    }
    
    @keyframes cardFloat {
      0%, 100% {
        transform: translateY(0px);
      }
      50% {
        transform: translateY(-2px);
      }
    }
    
    .card:hover {
      animation-play-state: paused;
    }
  `]
})
export class CardComponent {
  @Input() title?: string;
  @Input() size: 'compact' | 'normal' | 'large' = 'normal';

  get hasHeaderContent(): boolean {
    return !!this.title;
  }

  get hasFooterContent(): boolean {
    // This would need to be implemented with ViewChild or similar for proper detection
    return false;
  }

  getCardClasses(): string {
    let classes = ['card'];
    
    if (this.size !== 'normal') {
      classes.push(`card-${this.size}`);
    }
    
    return classes.join(' ');
  }
}
