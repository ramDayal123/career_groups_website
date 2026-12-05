import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from 'src/app/services/api-services';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  isRegister = false;
  loading = false;
  showPassword = false;
  rememberMe = false;

  message = '';
  messageType: 'success' | 'error' = 'success';


  // REGISTRATION DATA
  registerData = {
    key: '',
    emailid: '',
    password: '',
    admin: true
  };

  // LOGIN DATA
  loginData = {
    emailid: '',
    password: ''
  };

  constructor(private api: ApiService) { }


  // SWITCH LOGIN / REGISTRATION
  switchMode(): void {

    this.isRegister = !this.isRegister;

    this.resetForm();

  }


  // RESET FORM
  resetForm(): void {

    this.registerData = {
      key: '',
      emailid: '',
      password: '',
      admin: true
    };

    this.loginData = {
      emailid: '',
      password: ''
    };
    this.showPassword = false;
    this.message = '';

  }


  // MESSAGE
  showMessage(message: string, success: boolean): void {
    this.message = message;
    this.messageType = success ? 'success' : 'error';

  }

  // PASSWORD VISIBILITY
  togglePassword(): void {
    this.showPassword = !this.showPassword;

  }


  // ================= REGISTRATION API =================

  registerAdmin(): void {

    if (!this.registerData.key.trim()) {
      this.showMessage('Registration key is required', false);
      return;

    }

    if (this.registerData.password.length < 6) {
      this.showMessage('Password must be at least 6 characters', false);
      return;
    }
    const payload = {
      key: this.registerData.key.trim(),
      emailid: this.registerData.emailid.trim().toLowerCase(),
      password: this.registerData.password,
      admin: true
    };

    this.loading = true;

    this.api.post('/admin/register', payload).subscribe({
      next: (response) => {
        this.loading = false;
        this.isRegister = false;
        this.resetForm();
        this.showMessage(
          response.message || 'Registration successful. Please login.',
          true
        );
      },

      error: (error) => {

        this.loading = false;

        this.showMessage(
          error.error?.message || 'Registration failed',
          false
        );

      }

    });

  }


  // ================= LOGIN API =================

  loginAdmin(): void {

    const payload = {

      emailid: this.loginData.emailid.trim().toLowerCase(),
      password: this.loginData.password

    };

    this.loading = true;
    this.api.post('/admin/login', payload).subscribe({
      next: (response) => {
        this.loading = false;
        this.showMessage(
          response.message || 'Login successful',
          true
        );
        console.log('Admin Login Response:', response);
        window.location.href = 'https://admin.careergroups.in/certificates';
        // Add dashboard navigation after secure
        // authentication/session implementation.

      },

      error: (error) => {

        this.loading = false;

        this.showMessage(
          error.error?.message || 'Login failed',
          false
        );
      }
    });
  }
}