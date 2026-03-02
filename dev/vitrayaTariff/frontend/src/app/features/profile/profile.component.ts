import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../auth/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <div class="profile-container">
      <div class="profile-header">
        <h1>User Profile</h1>
        <p class="subtitle">Manage your account settings</p>
      </div>

      <mat-card>
        <mat-card-header>
          <mat-icon mat-card-avatar>person</mat-icon>
          <mat-card-title>Profile Information</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p>Name: {{ currentUser?.name }}</p>
          <p>Email: {{ currentUser?.email }}</p>
          <p>Role: {{ currentUser?.role }}</p>
        </mat-card-content>
        <mat-card-actions>
          <button mat-button>Edit Profile</button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .profile-container { padding: 24px; }
    .profile-header h1 { color: #1976d2; margin: 0; }
  `]
})
export class ProfileComponent implements OnInit {
  currentUser: any;
  constructor(private authService: AuthService) { }
  ngOnInit(): void {
    if(this.authService.getCurrentUser()){
      this.currentUser = this.authService.getCurrentUser();
    }
  }
}
