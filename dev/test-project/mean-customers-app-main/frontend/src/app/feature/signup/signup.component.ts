import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ CommonModule, FormsModule],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css'
})
export class SignupComponent {
form = { name: '', email: '', password: '' };

  constructor(private auth: AuthService) {}

  onSubmit() {
    this.auth.signup(this.form).subscribe({
      next: res => alert("Signup success"),
      error: err => alert(err.error.message)
    });
  }

  goToLogin() {
    this.auth.navigateToLogin();
  }
}
