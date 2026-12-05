import {Component,OnInit,OnDestroy,ChangeDetectorRef} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Sidebar} from '../../shared/sidebar/sidebar';
import {Auth} from '../../services/auth';
import {Router} from '@angular/router';

@Component({
  imports: [
    CommonModule,
    FormsModule,
    Sidebar
  ],
  selector: 'app-settings',
  styleUrl: './settings.css',
  templateUrl: './settings.html'
})
export class Settings implements OnInit, OnDestroy {
  activeSection = 'profile';
  user: any = {
    id: null,
    name: '',
    email: '',
    profile_photo: null
  };

  selectedPhoto: File | null = null;
  photoUploading = false;
  selectedTheme: 'light' | 'dark' | 'system' = 'light';
  private systemThemeListener?: (event: MediaQueryListEvent) => void;

  constructor(
    private auth: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadTheme();
    this.watchSystemTheme();
  }

  ngOnDestroy(): void {
    if (this.systemThemeListener) {
      window
        .matchMedia('(prefers-color-scheme: dark)')
        .removeEventListener(
          'change',
          this.systemThemeListener
        );
    }
  }

  selectSection(section: string): void {
    this.activeSection = section;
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
          this.user =
            JSON.parse(savedUser);
        }
      }
    });
     this.cdr.detectChanges();
  }

  loadTheme(): void {
    const savedTheme =
      localStorage.getItem('theme');
    if (
      savedTheme === 'dark' ||
      savedTheme === 'light' ||
      savedTheme === 'system'
    ) {
      this.selectedTheme =
        savedTheme;
    } else {
      this.selectedTheme = 'light';
    }
    this.applyTheme(
      this.selectedTheme
    );
  }
  changeTheme(
    theme: 'light' | 'dark' | 'system'
  ): void {
    this.selectedTheme = theme;
    localStorage.setItem(
      'theme',
      theme
    );
    this.applyTheme(theme);
  }

  applyTheme(
    theme: 'light' | 'dark' | 'system'
  ): void {
    const html =
      document.documentElement;
    html.classList.remove(
      'light-theme',
      'dark-theme'
    );
    if (theme === 'dark') {
      html.classList.add(
        'dark-theme'
      );
      return;
    }
    if (theme === 'light') {
      html.classList.add(
        'light-theme'
      );
      return;
    }
    const prefersDark =
      window.matchMedia(
        '(prefers-color-scheme: dark)'
      ).matches;
    if (prefersDark) {
      html.classList.add(
        'dark-theme'
      );
    } else {
      html.classList.add(
        'light-theme'
      );
    }
  }

  watchSystemTheme(): void {
    const mediaQuery =
      window.matchMedia(
        '(prefers-color-scheme: dark)'
      );
    this.systemThemeListener =
      () => {
        if (
          this.selectedTheme === 'system'
        ) {
          this.applyTheme(
            'system'
          );
        }
      };
    mediaQuery.addEventListener(
      'change',
      this.systemThemeListener
    );
  }

  onPhotoSelected(
    event: Event
  ): void {
    const input =
      event.target as HTMLInputElement;
    if (
      !input.files ||
      input.files.length === 0
    ) {
      return;
    }
    const file =
      input.files[0];
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];
    if (
      !allowedTypes.includes(
        file.type
      )
    ) {
      alert(
        'Please select a JPG, PNG or WEBP image.'
      );
      input.value = '';
      return;
    }
    if (
      file.size > 5 * 1024 * 1024
    ) {
      alert(
        'Profile photo must be smaller than 5 MB.'
      );
      input.value = '';
      return;
    }
    this.selectedPhoto =
      file;
    this.uploadPhoto();
  }

  uploadPhoto(): void {
    if (!this.selectedPhoto) {
      return;
    }
    this.photoUploading = true;
    this.auth
      .uploadProfilePhoto(
        this.selectedPhoto
      )
      .subscribe({
        next: (response) => {
          this.photoUploading =
            false;
          this.user.profile_photo =
            response.profile_photo;
          localStorage.setItem(
            'user',
            JSON.stringify(
              this.user
            )
          );
          this.selectedPhoto =
            null;
          alert(
            'Profile photo updated successfully.'
          );
        },
        error: (error) => {
          this.photoUploading =
            false;
          console.error(
            'Photo upload failed:',
            error
          );
          alert(
            error?.error?.detail ||
            'Unable to upload profile photo.'
          );
        }
      });
  }

  removePhoto(): void {
    const confirmed =
      confirm(
        'Are you sure you want to remove your profile photo?'
      );
    if (!confirmed) {
      return;
    }
    this.auth
      .deleteProfilePhoto()
      .subscribe({
        next: () => {
          this.user.profile_photo =
            null;
          localStorage.setItem(
            'user',
            JSON.stringify(
              this.user
            )
          );
          alert(
            'Profile photo removed successfully.'
          );
        },
        error: (error) => {
          console.error(
            'Unable to remove photo:',
            error
          );
          alert(
            error?.error?.detail ||
            'Unable to remove profile photo.'
          );
        }
      });
  }

  manageMembers(): void {
    this.router.navigate(
      ['/user']
    );
  }

  saveChanges(): void {
    console.log(
      'Settings saved for:',
      this.user
    );
    alert(
      'Settings saved successfully.'
    );
  }
}