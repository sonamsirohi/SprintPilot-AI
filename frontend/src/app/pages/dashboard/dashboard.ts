import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../../services/project';
import { NgFor } from '@angular/common';
import {
  Sidebar
} from '../../shared/sidebar/sidebar';
import { Topbar } from '../topbar/topbar';
import { Task } from '../../services/task';
import { ActivityService } from '../../services/activity';
import { DashboardService } from '../../services/dashboard';
import { ReportService } from '../../services/report';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, NgFor, Sidebar, Topbar],
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {

  projects: any[] = [];
  recentProjects: any[] = [];
  projectCount = 0;
  upcomingTasks: any[] = [];
  recentActivities: any[] = [];
  activeTasks = 0;
aiActions = 0;
completedTasks = 0;
userName = 'User';
greeting = 'Good morning';

  constructor(
    private projectService: Project,
    private cdr: ChangeDetectorRef,
    private taskservice: Task,
    private activityService: ActivityService,
    private reportService: ReportService,
    private dashboardService: DashboardService
  ) { }

  ngOnInit(): void {
    this.loadUserGreeting();
    this.loadProjects();
    this.loadUpcomingTasks();
    this.loadRecentActivities();
    this.loadDashboardStats();
  }

 loadDashboardStats(): void {
  this.taskservice.getTasks().subscribe({
    next: (tasks: any[]) => {
      this.activeTasks = tasks.filter(
        task => task.status === 'In Progress'
      ).length;

      this.completedTasks = tasks.filter(
        task => task.status === 'Completed' || task.status === 'Done'
      ).length;
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error('Unable to load task statistics:', error);
      this.activeTasks = 0;
      this.completedTasks = 0;
      this.cdr.detectChanges();
    }
  });

  this.reportService.getReports().subscribe({
    next: (reports: any[]) => {
      const now = new Date();

      // Start of current week - Monday
      const startOfWeek = new Date(now);
      const day = startOfWeek.getDay();

      const difference = day === 0 ? 6 : day - 1;

      startOfWeek.setDate(startOfWeek.getDate() - difference);
      startOfWeek.setHours(0, 0, 0, 0);

      this.aiActions = reports.filter((report: any) => {
        if (report.source !== 'AI') {
          return false;
        }

        if (!report.created_at) {
          return false;
        }

        const createdAt = new Date(report.created_at);

        return createdAt >= startOfWeek && createdAt <= now;
      }).length;
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error('Unable to load AI action statistics:', error);
      this.aiActions = 0;
    }
  });
}
  loadUpcomingTasks(): void {
    this.taskservice.getTasks().subscribe({
      next: (tasks: any[]) => {
        this.upcomingTasks = tasks
          .filter(task =>
            task.status !== 'Completed' &&
            task.status !== 'Done'
          )
          .sort((a, b) => {
            if (!a.due_date) return 1;
            if (!b.due_date) return -1;
            return new Date(a.due_date).getTime() -
              new Date(b.due_date).getTime();
          })
          .slice(0, 3);
          this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Unable to load upcoming tasks:', error);
        this.upcomingTasks = [];
      }
    });
    this.cdr.detectChanges();
  }

  loadUserGreeting(): void {
  const savedUser = localStorage.getItem('user');

  if (savedUser) {
    try {
      const user = JSON.parse(savedUser);
      this.userName = user.name || 'User';
    } catch {
      this.userName = 'User';
    }
  }

  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    this.greeting = 'Good morning';
  } else if (hour >= 12 && hour < 16) {
    this.greeting = 'Good afternoon';
  } else if (hour >= 16 && hour < 23) {
    this.greeting = 'Good evening';
  } else {
    this.greeting = 'Good night';
  }
}
  getDueText(dueDate: string | null): string {

    if (!dueDate) {
      return 'No due date';
    }

    const today = new Date();
    const due = new Date(dueDate);

    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    const difference =
      Math.round(
        (due.getTime() - today.getTime()) /
        (1000 * 60 * 60 * 24)
      );

    if (difference < 0) {
      return 'Overdue';
    }

    if (difference === 0) {
      return 'Due today';
    }

    if (difference === 1) {
      return 'Due tomorrow';
    }

    return `Due ${due.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short'
    })}`;
  }
  loadRecentActivities(): void {
    this.activityService.getRecentActivities().subscribe({
      next: (activities: any[]) => {
        this.recentActivities = activities.slice(0, 3);
      },
      error: (error) => {
        console.error('Unable to load recent activities:', error);
        this.recentActivities = [];
      }
    });
  }
  
  loadProjects(): void {
  console.log('Loading projects...');

  this.projectService.getProjects().subscribe({
    next: (response: any[]) => {
      console.log('API RESPONSE:', response);
      console.log('API RESPONSE LENGTH:', response.length);

      // Keep all projects available for the project count
      this.projects = response;

      // Total project count
      this.projectCount = response.length;

      // Sort by latest project first
      this.recentProjects = [...response]
        .sort((a, b) => {
          const dateA = new Date(
            a.updated_at || a.created_at || 0
          ).getTime();

          const dateB = new Date(
            b.updated_at || b.created_at || 0
          ).getTime();

          return dateB - dateA;
        })
        .slice(0, 3);

      console.log('Recent 3 projects:', this.recentProjects);

      this.cdr.detectChanges();
    },

    error: (error) => {
      console.error('GET PROJECTS ERROR:', error);
      this.projects = [];
      this.recentProjects = [];
      this.projectCount = 0;
    }
  });
}
}