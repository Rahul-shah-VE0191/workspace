import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
email = '';
  password = '';

  constructor(private auth: AuthService) {}

  login() {
    this.auth.login({ email: this.email, password: this.password })
      .subscribe({
        next: res => {alert("Login successful!"),
        this.auth.navigateToCustomers();

        },
        error: err => alert("Invalid credentials")
      });
  }

  goToSignup() {
    this.auth.navigateToSignup();
  }
}
