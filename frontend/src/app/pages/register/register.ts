import { Component } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { Auth } from '../../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  constructor(
    private auth: Auth,
    private router: Router
  ) { }

  register() {

    if (!this.name.trim() || !this.email.trim() || !this.password || !this.confirmPassword) {
      alert('Please fill all the details.');
      return;
    }

    // Check email format  
    if(!this.email.includes('@'))
    {
      alert('Please enter a valid email address.');
      return;
    }
    // Check password length 
    if (this.password.length < 8) {
      alert('Password must be at least 8 characters long.');
      return;
    }

    if (this.password !== this.confirmPassword) {
      alert('Passwords do not match.');
      return;
    }

    const userData = {
      name: this.name,
      email: this.email,
      password: this.password
    };

    this.auth.register(userData).subscribe({

      next: (response) => {
        console.log('Registration successful:', response);

        alert('Account created successfully!');

        this.router.navigate(['/login']);
      },

      error: (error) => {
        console.error('Registration failed:', error);

        if (error.error?.detail) {
          alert(error.error.detail);
        } else {
          alert('Registration failed. Please try again.');
        }
      }

    });
  }
}