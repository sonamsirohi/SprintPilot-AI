import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Auth } from '../../services/auth';

@Component({
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive
  ],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html'
})
export class Sidebar implements OnInit {
  user: any = {
    id: null,
    name: '',
    email: '',
    profile_photo: null
  };
  showUserMenu = false;
  deletingAccount = false;

  constructor(
    private auth: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadCurrentUser();
  }

  loadCurrentUser(): void {
    this.auth.getCurrentUser().subscribe({
      next: (user) => {
        this.user = user;
        localStorage.setItem(
          'user',
          JSON.stringify(user)
        );
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(
          'Unable to load current user:',
          error
        );
        const savedUser =
          localStorage.getItem('user');
        if (savedUser) {
          try {
            this.user =
              JSON.parse(savedUser);
          } catch {
            this.user = {
              id: null,
              name: '',
              email: '',
              profile_photo: null
            };
          }
        }
      }
    });
    this.cdr.detectChanges();
  }

  toggleUserMenu(): void {
    this.showUserMenu =
      !this.showUserMenu;
    this.cdr.detectChanges();
  }

  logout(): void {
    const confirmed =
      confirm(
        'Are you sure you want to logout?'
      );
    if (!confirmed) {
      return;
    }
    this.showUserMenu = false;
    localStorage.removeItem(
      'access_token'
    );
    localStorage.removeItem(
      'user'
    );
    this.router.navigate([
      '/login'
    ]);
  }

  deleteAccount(): void {
    this.showUserMenu = false;
    const confirmed =
      confirm(
        'Are you sure you want to delete your account? This action cannot be undone.'
      );
    if (!confirmed) {
      return;
    }
    const finalConfirmation =
      confirm(
        'Your account and associated data will be permanently deleted. Continue?'
      );
    if (!finalConfirmation) {
      return;
    }
    this.deletingAccount = true;
    this.auth.deleteAccount().subscribe({
      next: () => {
        this.deletingAccount = false;
        localStorage.removeItem(
          'access_token'
        );
        localStorage.removeItem(
          'user'
        );
        alert(
          'Your account has been deleted successfully.'
        );
        this.router.navigate([
          '/login'
        ]);
      },
      error: (error) => {
        this.deletingAccount = false;
        console.error(
          'Account deletion failed:',
          error
        );
        alert(
          error?.error?.detail ||
          'Unable to delete your account.'
        );
      }
    });
  }
}