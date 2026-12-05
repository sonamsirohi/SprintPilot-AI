import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../../services/project';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { Topbar } from '../topbar/topbar';

@Component({
  selector: 'app-projects',
  imports: [RouterLink, Sidebar,Topbar],
  styleUrl: './projects.css',
  templateUrl: './projects.html',
})
export class Projects implements OnInit {

  projects: any[] = [];
  selectedFilter = 'All';

  constructor(
    private projectService: Project,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    console.log('Loading projects...');
    this.projectService.getProjects().subscribe({
      next: (response: any[]) => {
        console.log('API RESPONSE:', response);
        console.log('API PROJECT COUNT:', response.length);
        this.projects = response.map((project: any) => ({
          id: project.id,
          name: project.name,
          description: project.description,
          project_type: project.project_type,
          methodology: project.methodology,
          start_date: project.start_date,
          target_end_date: project.target_end_date,
          priority: project.priority,
          status: project.status,
          generate_ai_plan: project.generate_ai_plan,
          // UI properties
          initials: this.getInitials(project.name),
          color: this.getColor(project.id),
          type: project.project_type,
          ai: project.generate_ai_plan,
          progress: 0,
          tasks: '0 / 0',
          dueDate: project.target_end_date
            ? this.formatDate(project.target_end_date)
            : 'No due date',
          members: ['S']
        }));
        console.log('FRONTEND PROJECTS:', this.projects);
        console.log('FRONTEND PROJECT COUNT:', this.projects.length);
        // Make sure UI updates immediately
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(
          'Failed to load projects:',
          error
        );
        alert(
          'Unable to load projects.'
        );
      }
    });
  }

  getInitials(name: string): string {
    if (!name) {
      return 'PR';
    }
    const words = name.trim().split(/\s+/);

    if (words.length === 1) {
      return words[0]
        .substring(0, 2)
        .toUpperCase();
    }
    return (
      words[0][0] +
      words[1][0]
    ).toUpperCase();
  }

  getColor(id: number): string {
    const colors = [
      'purple',
      'blue',
      'green',
      'orange',
      'pink',
      'cyan'
    ];
    return colors[(id - 1) % colors.length];
  }

  formatDate(date: string): string {
    const dateObject = new Date(date);
    return dateObject.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }
    );
  }
  setFilter(filter: string): void {
    this.selectedFilter = filter;
  }

  get filteredProjects(): any[] {
    if (this.selectedFilter === 'All') {
      return this.projects;
    }
    return this.projects.filter(
      (project: any) =>
        project.status === this.selectedFilter
    );
  }
}