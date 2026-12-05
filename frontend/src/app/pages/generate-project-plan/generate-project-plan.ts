import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import {
  Router,
  RouterLink
} from '@angular/router';

import { FormsModule } from '@angular/forms';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { Project } from '../../services/project';

@Component({
  selector: 'app-generate-project-plan',
  imports: [
    Sidebar,
    FormsModule,
  ],
  templateUrl: './generate-project-plan.html',
  styleUrl: './generate-project-plan.css'
})
export class GenerateProjectPlan implements OnInit {

  projects: any[] = [];

  selectedProjectId: string = '';

  selectedProject: any = null;

  loading = true;

  generating = false;

  constructor(
    private router: Router,
    private projectService: Project,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {

    this.loading = true;

    this.projectService.getProjects().subscribe({

      next: (response: any[]) => {

        console.log('PROJECTS:', response);

        this.projects = response;

        this.loading = false;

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

        this.loading = false;

        this.cdr.detectChanges();
      }
    });
  }

  onProjectChange(): void {

    if (!this.selectedProjectId) {

      this.selectedProject = null;

      return;
    }

    this.selectedProject =
      this.projects.find(
        project =>
          project.id === Number(
            this.selectedProjectId
          )
      );

    console.log(
      'SELECTED PROJECT:',
      this.selectedProject
    );
  }

  generateProjectPlan(): void {

    if (!this.selectedProjectId) {

      alert(
        'Please select a project.'
      );

      return;
    }

    if (!this.selectedProject) {

      alert(
        'Please select a valid project.'
      );

      return;
    }

    this.generating = true;

    console.log(
      'Generating AI plan for project:',
      this.selectedProject
    );

    this.projectService
      .generateProjectPlan(
        this.selectedProject.id
      )
      .subscribe({

       next: (response: any) => {

  console.log(
    'AI PROJECT PLAN:',
    response
  );

  this.generating = false;

  const projectId = Number(
    this.selectedProject.id
  );

  const storageKey =
    `generatedProjectPlan_${projectId}`;

  sessionStorage.setItem(
    storageKey,
    JSON.stringify(response)
  );

  console.log(
    '=============================='
  );

  console.log(
    'PLAN SAVED'
  );

  console.log(
    'PROJECT ID:',
    projectId
  );

  console.log(
    'STORAGE KEY:',
    storageKey
  );

  console.log(
    'STORED VALUE:',
    sessionStorage.getItem(storageKey)
  );

  console.log(
    '=============================='
  );

  this.cdr.detectChanges();

  this.router.navigate([
    '/project-plan',
    projectId
  ]);
},

        error: (error) => {

          console.error(
            'AI PROJECT PLAN ERROR:',
            error
          );

          this.generating = false;

          let message =
            'Unable to generate project plan.';

          if (
            error?.error?.detail
          ) {

            message =
              error.error.detail;
          }

          alert(message);

          this.cdr.detectChanges();
        }
      });
  }

  cancel(): void {

    this.router.navigate([
      '/dashboard'
    ]);
  }
}