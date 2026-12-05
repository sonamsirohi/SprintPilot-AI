import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../services/auth';
import { NgIf } from '@angular/common';

@Component({
  imports: [RouterLink, FormsModule, NgIf],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  email = '';
  password = '';
  errorMessage = '';
  isLoading = false;

  constructor(
    private auth: Auth,
    private router: Router) { }
  login() { // Clear previous error 
    this.errorMessage = '';
    // Basic validation 
    if (!this.email || !this.password) {
      alert('Please enter your email and password.');
      return;
    }
    this.isLoading = true;
    this.auth.login(this.email, this.password).subscribe({
      next: (response: any) => {
        console.log('Login successful:', response);

        localStorage.setItem(
          'access_token',
          response.access_token
        );

        localStorage.setItem(
          'user',
          JSON.stringify(response.user)
        );

        this.isLoading = false;

        this.router.navigate(['/dashboard']);
      },

      error: (error) => {
        console.log('Login failed:', error);

        this.isLoading = false;

        if (error.status === 401) {
        alert('Invalid email or password.');
      }
      else if (error.status === 422) {
        alert('Please enter a valid email and password.');
      }
      else if (error.status === 0) {
        alert('Unable to connect to the server.');
      }
      else {
        alert(
          error.error?.detail || 'Login failed. Please try again.'
        );
      }
      }
    });
  }
}
