import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RequirementService } from '../../services/requirement';
import { HttpClient } from '@angular/common/http';
import { Topbar } from '../topbar/topbar';

@Component({
  imports: [
    CommonModule,
    FormsModule,
    Sidebar,
    RouterLink, Topbar
  ],
  selector: 'app-requirements',
  styleUrl: './requirements.css',
  templateUrl: './requirements.html'
})
export class Requirements implements OnInit {
  projects: any[] = [];
  selectedProjectId: number | null = null;
  requirements: any[] = [];
  filteredRequirements: any[] = [];
  selectedStatus = 'All';
  selectedPriority = 'All';
  showTasksModal = false;
  selectedRequirement: any = null;
  generatedTasks: any[] = [];
  loadingGeneratedTasks = false;
  searchTerm = '';
  loading = false;
  generatingRequirementId: number | null = null;
  openActionMenuId: number | null = null;

  constructor(
    private requirementService: RequirementService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.requirementService.getProjects().subscribe({
      next: (projects) => {
        this.projects = projects || [];
        const projectId = Number(
          this.route.snapshot.queryParamMap.get('projectId')
        );
        if (
          projectId &&
          this.projects.some(
            project => Number(project.id) === projectId
          )
        ) {
          this.selectedProjectId = projectId;
        } else if (this.projects.length > 0) {
          this.selectedProjectId =
            Number(this.projects[0].id);
        }
        this.loadRequirements();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(
          'Unable to load projects:',
          error
        );
        this.projects = [];
      }
    });
  }

  loadRequirements(): void {
    if (this.selectedProjectId === null) {
      this.requirements = [];
      this.filteredRequirements = [];
      return;
    }
    this.loading = true;
    this.requirementService
      .getRequirements(this.selectedProjectId)
      .subscribe({
        next: (requirements) => {
          this.requirements = (
            requirements || []
          ).map(requirement => ({
            ...requirement,
            tasks: requirement.tasks || 0,
            tasks_generated:
              requirement.tasks_generated === true
          }));
          this.loading = false;
          this.applyFilters();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error(
            'Unable to load requirements:',
            error
          );
          this.requirements = [];
          this.filteredRequirements = [];
          this.loading = false;
        }
      });
  }

  onProjectChange(): void {
    this.openActionMenuId = null;
    this.loadRequirements();
  }

  applyFilters(): void {
    let result = [
      ...this.requirements
    ];
    if (this.searchTerm.trim()) {
      const search =
        this.searchTerm
          .trim()
          .toLowerCase();
      result = result.filter(
        requirement =>
          requirement.title
            ?.toLowerCase()
            .includes(search) ||
          requirement.description
            ?.toLowerCase()
            .includes(search) ||
          requirement.requirement_code
            ?.toLowerCase()
            .includes(search)
      );
    }
    if (this.selectedStatus !== 'All') {
      result = result.filter(
        requirement =>
          requirement.status ===
          this.selectedStatus
      );
    }
    if (this.selectedPriority !== 'All') {
      result = result.filter(
        requirement =>
          requirement.priority ===
          this.selectedPriority
      );
    }
    this.filteredRequirements =
      result;
  }

  onSearch(): void {
    this.applyFilters();
  }

  onStatusChange(status: string): void {
    this.selectedStatus = status;
    this.applyFilters();
  }

  onPriorityChange(priority: string): void {
    this.selectedPriority = priority;
    this.applyFilters();
  }

  toggleActionMenu(
    requirementId: number
  ): void {
    if (
      this.openActionMenuId ===
      requirementId
    ) {
      this.openActionMenuId = null;
    } else {
      this.openActionMenuId =
        requirementId;
    }
  }

  generateTasks(
    requirement: any
  ): void {
    // Prevent duplicate click
    if (
      this.generatingRequirementId !== null
    ) {
      return;
    }

    // Prevent generation if already generated
    if (
      requirement.tasks_generated === true
    ) {
      return;
    }
    this.generatingRequirementId =
      requirement.id;
    this.requirementService
      .generateTasks(requirement.id)
      .subscribe({
        next: (response) => {
          console.log(
            'Generated tasks:',
            response
          );
          // Immediately disable button
          requirement.tasks_generated = true;
          requirement.tasks =
            response.tasks_created || 0;
          requirement.status =
            'In Progress';
          this.generatingRequirementId =
            null;
          this.applyFilters();
          this.cdr.detectChanges();
          alert(
            `${response.tasks_created} tasks generated successfully.`
          );
          // Reload from database
          this.loadRequirements();
        },
        error: (error) => {
          console.error(
            'Task generation failed:',
            error
          );
          this.generatingRequirementId =
            null;
          this.cdr.detectChanges();
          alert(
            error?.error?.detail ||
            'Unable to generate tasks.'
          );
        }
      });
  }

  viewGeneratedTasks(
    requirement: any
  ): void {
    this.openActionMenuId = null;
    this.selectedRequirement =
      requirement;
    this.generatedTasks = [];
    this.showTasksModal = true;
    this.loadingGeneratedTasks =
      true;
    this.http.get<any[]>(
      `http://127.0.0.1:8000/api/tasks/requirement/${requirement.id}`
    ).subscribe({
      next: (tasks) => {
        console.log(
          'Generated tasks loaded:',
          tasks
        );
        this.generatedTasks =
          tasks || [];
        this.loadingGeneratedTasks =
          false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(
          'Failed to load generated tasks:',
          error
        );
        this.generatedTasks = [];
        this.loadingGeneratedTasks =
          false;
        this.cdr.detectChanges();
        alert(
          error?.error?.detail ||
          'Unable to load generated tasks.'
        );
      }
    });
  }

  closeTasksModal(): void {
    this.showTasksModal = false;
    this.selectedRequirement =
      null;
    this.generatedTasks = [];
    this.loadingGeneratedTasks =
      false;
  }

  addRequirement(): void {
    this.router.navigate([
      '/add-requirements'
    ]);
  }

  get totalRequirements(): number {
    return this.requirements.length;
  }

  get inProgressCount(): number {
    return this.requirements.filter(
      requirement =>
        requirement.status ===
        'In Progress'
    ).length;
  }

  get completedCount(): number {
    return this.requirements.filter(
      requirement =>
        requirement.status ===
        'Completed'
    ).length;
  }

  get needsReviewCount(): number {
    return this.requirements.filter(
      requirement =>
        requirement.status ===
        'Draft'
    ).length;
  }
}