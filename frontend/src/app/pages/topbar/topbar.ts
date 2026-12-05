
import {
  Component,
  OnInit,
  OnDestroy,
  ElementRef,
  HostListener,
  ViewChild,
  Input
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { Auth } from '../../services/auth';

interface SearchResult {
  title: string;
  description: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './topbar.html',
  styleUrl: './topbar.css'
})
export class Topbar implements OnInit, OnDestroy {
  @Input() pageTitle = 'Dashboard';

  @ViewChild('searchInput')
  searchInput!: ElementRef<HTMLInputElement>;

  user: any = {
    id: null,
    name: '',
    email: '',
    profile_photo: null
  };

  searchQuery = '';
  searchResults: SearchResult[] = [];

  showProfileMenu = false;
  showNotifications = false;

  // Replace with your real notification API when available.
  hasNotifications = false;

  private subscriptions = new Subscription();

  private readonly pages: SearchResult[] = [
    {
      title: 'Dashboard',
      description: 'View your workspace overview',
      route: '/dashboard',
      icon: '⌂'
    },
    {
      title: 'Projects',
      description: 'View and manage projects',
      route: '/projects',
      icon: '▣'
    },
    {
      title: 'Tasks',
      description: 'View and manage tasks',
      route: '/tasks',
      icon: '✓'
    },
    {
      title: 'Sprint Planning',
      description: 'Plan and manage sprints',
      route: '/sprint-planning',
      icon: '⚡'
    },
    {
      title: 'AI Assistant',
      description: 'Ask your AI project assistant',
      route: '/ai-assistant',
      icon: '✦'
    },
    {
      title: 'Requirements',
      description: 'Manage project requirements',
      route: '/requirements',
      icon: '☷'
    },
    {
      title: 'Meetings',
      description: 'View and manage meetings',
      route: '/meetings',
      icon: '♬'
    },
    {
      title: 'Documents',
      description: 'View project documents',
      route: '/documents',
      icon: '▤'
    },
    {
      title: 'Reports',
      description: 'View project reports',
      route: '/reports',
      icon: '▥'
    },
    {
      title: 'Settings',
      description: 'Manage your account settings',
      route: '/settings',
      icon: '⚙'
    },
    {
      title: 'Help & Support',
      description: 'Get help with SprintPilot AI',
      route: '/help-support',
      icon: '?'
    }
  ];

  constructor(
    private auth: Auth,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();

    this.updatePageTitle(this.router.url);

    this.subscriptions.add(
      this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe((event: NavigationEnd) => {
          this.updatePageTitle(event.urlAfterRedirects);
          this.closeMenus();
        })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private loadCurrentUser(): void {
    const savedUser = localStorage.getItem('user');

    if (savedUser) {
      try {
        this.user = {
          ...this.user,
          ...JSON.parse(savedUser)
        };
      } catch {
        localStorage.removeItem('user');
      }
    }

    if (!localStorage.getItem('access_token')) {
      return;
    }

    this.subscriptions.add(
      this.auth.getCurrentUser().subscribe({
        next: (user: any) => {
          this.user = user;
          localStorage.setItem('user', JSON.stringify(user));
        },
        error: (error: any) => {
          console.error('Unable to load user profile:', error);
        }
      })
    );
  }

  private updatePageTitle(url: string): void {
    const route = url.split('?')[0].replace(/\/$/, '') || '/dashboard';

    const page = this.pages.find(item => item.route === route);

    this.pageTitle = page?.title || 'SprintPilot AI';
  }

  onSearch(): void {
    const query = this.searchQuery.trim().toLowerCase();

    if (!query) {
      this.searchResults = [];
      return;
    }

    this.searchResults = this.pages.filter(page =>
      page.title.toLowerCase().includes(query) ||
      page.description.toLowerCase().includes(query)
    );
  }

  openFirstResult(): void {
    if (this.searchResults.length > 0) {
      this.openResult(this.searchResults[0]);
    }
  }

  openResult(result: SearchResult): void {
    this.searchQuery = '';
    this.searchResults = [];
    this.router.navigate([result.route]);
  }

  toggleProfileMenu(): void {
    this.showProfileMenu = !this.showProfileMenu;
    this.showNotifications = false;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    this.showProfileMenu = false;
  }

  openSettings(): void {
    this.closeMenus();
    this.router.navigate(['/settings']);
  }

  logout(): void {
    const confirmed = confirm('Are you sure you want to logout?');

    if (!confirmed) {
      return;
    }

    localStorage.removeItem('access_token');
    localStorage.removeItem('user');

    this.closeMenus();
    this.router.navigate(['/login']);
  }

  private closeMenus(): void {
    this.showProfileMenu = false;
    this.showNotifications = false;
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent): void {
    if (
      event.ctrlKey &&
      event.key.toLowerCase() === 'k'
    ) {
      event.preventDefault();
      this.searchInput?.nativeElement.focus();
    }

    if (event.key === 'Escape') {
      this.searchQuery = '';
      this.searchResults = [];
      this.closeMenus();
      this.searchInput?.nativeElement.blur();
    }
  }

  @HostListener('document:click', ['$event'])
  handleOutsideClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    if (!target.closest('.profile-container')) {
      this.showProfileMenu = false;
    }

    if (!target.closest('.notification-panel') &&
        !target.closest('.notification')) {
      this.showNotifications = false;
    }
  }
}