import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IconComponent } from '../../ui/icon.component';
import { ButtonComponent } from '../../ui/button.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule,
    IconComponent,
    ButtonComponent
  ],
  template: `
    <footer class="footer">
      <div class="footer-container">
        <!-- Main Footer Content -->
        <div class="footer-content">
          <!-- Company Info -->
          <div class="footer-section company-info">
            <div class="logo-section">
              <app-icon name="electric" [size]="24" color="primary" class="footer-logo"></app-icon>
              <h3 class="company-name">Vitraya Tariff</h3>
            </div>
            <p class="company-description">
              Advanced tariff management and calculation system for modern energy solutions.
              Empowering businesses with intelligent pricing strategies.
            </p>
            <div class="social-links">
              <app-button variant="secondary" size="small" class="social-btn">
                <app-icon name="facebook" [size]="16"></app-icon>
              </app-button>
              <app-button variant="secondary" size="small" class="social-btn">
                <app-icon name="twitter" [size]="16"></app-icon>
              </app-button>
              <app-button variant="secondary" size="small" class="social-btn">
                <app-icon name="linkedin" [size]="16"></app-icon>
              </app-button>
              <app-button variant="secondary" size="small" class="social-btn">
                <app-icon name="email" [size]="16"></app-icon>
              </app-button>
            </div>
          </div>

          <!-- Quick Links -->
          <div class="footer-section">
            <h4 class="section-title">Quick Links</h4>
            <ul class="footer-links">
              <li><a routerLink="/dashboard">Dashboard</a></li>
              <li><a routerLink="/tariffs">Tariff Management</a></li>
              <li><a routerLink="/calculations">Calculator</a></li>
              <li><a routerLink="/reports">Reports & Analytics</a></li>
              <li><a routerLink="/users">User Management</a></li>
            </ul>
          </div>

          <!-- Support -->
          <div class="footer-section">
            <h4 class="section-title">Support</h4>
            <ul class="footer-links">
              <li><a routerLink="/help">Help Center</a></li>
              <li><a routerLink="/documentation">Documentation</a></li>
              <li><a routerLink="/api">API Reference</a></li>
              <li><a routerLink="/contact">Contact Support</a></li>
              <li><a routerLink="/feedback">Feedback</a></li>
            </ul>
          </div>

          <!-- Legal -->
          <div class="footer-section">
            <h4 class="section-title">Legal</h4>
            <ul class="footer-links">
              <li><a routerLink="/privacy">Privacy Policy</a></li>
              <li><a routerLink="/terms">Terms of Service</a></li>
              <li><a routerLink="/cookies">Cookie Policy</a></li>
              <li><a routerLink="/compliance">Compliance</a></li>
              <li><a routerLink="/security">Security</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-divider"></div>

        <!-- Footer Bottom -->
        <div class="footer-bottom">
          <div class="copyright">
            <p>&copy; {{ currentYear }} Vitraya Technologies. All rights reserved.</p>
          </div>
          <div class="footer-meta">
            <span class="version">Version {{ appVersion }}</span>
            <span class="separator">•</span>
            <span class="build-info">Build {{ buildNumber }}</span>
            <span class="separator">•</span>
            <span class="status" [class]="systemStatus.class">{{ systemStatus.text }}</span>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4C1D95 100%);
      color: white;
      margin-top: auto;
      position: relative;
      overflow: hidden;
    }

    .footer::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, #A855F7, transparent);
    }

    .footer-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px 20px;
    }

    .footer-content {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr;
      gap: 40px;
      margin-bottom: 32px;
    }

    .footer-section {
      display: flex;
      flex-direction: column;
    }

    .company-info {
      max-width: 300px;
    }

    .logo-section {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }

    .footer-logo {
      font-size: 32px;
      color: #FDE047;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
    }

    .company-name {
      font-size: 24px;
      font-weight: 700;
      margin: 0;
      background: linear-gradient(135deg, #FDE047, #F59E0B);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .company-description {
      color: rgba(255, 255, 255, 0.8);
      line-height: 1.6;
      margin: 0 0 20px 0;
      font-size: 14px;
    }

    .social-links {
      display: flex;
      gap: 8px;
    }

    .social-btn {
      color: rgba(255, 255, 255, 0.7);
      border-radius: 50%;
      transition: all 0.3s ease;
      width: 40px;
      height: 40px;
    }

    .social-btn:hover {
      color: #A855F7;
      background-color: rgba(168, 85, 247, 0.1);
      transform: translateY(-2px);
    }

    .section-title {
      font-size: 16px;
      font-weight: 600;
      margin: 0 0 16px 0;
      color: #E5E7EB;
      position: relative;
      padding-bottom: 8px;
    }

    .section-title::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 30px;
      height: 2px;
      background: linear-gradient(90deg, #A855F7, #C084FC);
      border-radius: 1px;
    }

    .footer-links {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .footer-links li {
      margin-bottom: 8px;
    }

    .footer-links a {
      color: rgba(255, 255, 255, 0.7);
      text-decoration: none;
      font-size: 14px;
      transition: all 0.3s ease;
      display: inline-block;
      position: relative;
    }

    .footer-links a:hover {
      color: #C084FC;
      transform: translateX(4px);
    }

    .footer-links a::before {
      content: '';
      position: absolute;
      bottom: -2px;
      left: 0;
      width: 0;
      height: 1px;
      background: #C084FC;
      transition: width 0.3s ease;
    }

    .footer-links a:hover::before {
      width: 100%;
    }

    .footer-divider {
      background-color: rgba(255, 255, 255, 0.1);
      margin: 0 0 20px 0;
    }

    .footer-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
    }

    .copyright p {
      margin: 0;
      color: rgba(255, 255, 255, 0.6);
      font-size: 14px;
    }

    .footer-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.5);
    }

    .separator {
      color: rgba(255, 255, 255, 0.3);
    }

    .version, .build-info {
      font-family: monospace;
      background-color: rgba(255, 255, 255, 0.1);
      padding: 2px 6px;
      border-radius: 4px;
    }

    .status {
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status.online {
      background-color: rgba(34, 197, 94, 0.2);
      color: #4ADE80;
      border: 1px solid rgba(74, 222, 128, 0.3);
    }

    .status.maintenance {
      background-color: rgba(245, 158, 11, 0.2);
      color: #FBBF24;
      border: 1px solid rgba(251, 191, 36, 0.3);
    }

    .status.offline {
      background-color: rgba(239, 68, 68, 0.2);
      color: #F87171;
      border: 1px solid rgba(248, 113, 113, 0.3);
    }

    /* Responsive Design */
    @media (max-width: 1024px) {
      .footer-content {
        grid-template-columns: 1fr 1fr;
        gap: 32px;
      }
      
      .company-info {
        max-width: none;
      }
    }

    @media (max-width: 768px) {
      .footer-container {
        padding: 32px 16px 16px;
      }

      .footer-content {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .footer-bottom {
        flex-direction: column;
        text-align: center;
        gap: 12px;
      }

      .footer-meta {
        flex-wrap: wrap;
        justify-content: center;
      }
    }

    @media (max-width: 480px) {
      .company-name {
        font-size: 20px;
      }

      .footer-logo {
        font-size: 28px;
      }

      .social-links {
        justify-content: center;
      }
    }
  `]
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
  appVersion = '1.0.0';
  buildNumber = 'b2024.01.20';
  
  systemStatus = {
    text: 'Online',
    class: 'online'
  };

  constructor() {
    // You can add logic here to check actual system status
    this.checkSystemStatus();
  }

  private checkSystemStatus(): void {
    // This would typically call a service to check system health
    // For demo purposes, we'll simulate different statuses
    const statuses = [
      { text: 'Online', class: 'online' },
      { text: 'Maintenance', class: 'maintenance' },
      { text: 'Offline', class: 'offline' }
    ];
    
    // For demo, always show online
    this.systemStatus = statuses[0];
  }
}
