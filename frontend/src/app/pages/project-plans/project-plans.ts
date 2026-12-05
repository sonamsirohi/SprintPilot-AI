import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { Project } from '../../services/project';

@Component({
  selector: 'app-project-plans',
  imports: [
    CommonModule,
    Sidebar
  ],
  templateUrl: './project-plans.html',
  styleUrl: './project-plans.css'
})
export class ProjectPlans implements OnInit {

  projects: any[] = [];
  loading = true;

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

      console.log('ALL PROJECTS:', response);

      this.projects = response.map((project: any) => {

        const storageKey =
          `generatedProjectPlan_${project.id}`;

        const storedPlan =
          sessionStorage.getItem(storageKey);

        console.log('-----------------------------');
        console.log('PROJECT NAME:', project.name);
        console.log('PROJECT ID:', project.id);
        console.log('STORAGE KEY:', storageKey);
        console.log('STORED PLAN:', storedPlan);
        console.log('HAS PLAN:', !!storedPlan);
        console.log('-----------------------------');

        return {
          ...project,
          hasPlan: storedPlan !== null
        };
      });

      console.log(
        'FINAL PROJECTS:',
        this.projects
      );

      this.loading = false;
      this.cdr.detectChanges();
    },

    error: (error) => {

      console.error(
        'FAILED TO LOAD PROJECTS:',
        error
      );

      this.loading = false;

      alert(
        'Unable to load projects.'
      );

      this.cdr.detectChanges();
    }
  });
}

  viewProjectPlan(projectId: number): void {

    const storedPlan =
      sessionStorage.getItem(
        `generatedProjectPlan_${projectId}`
      );

    if (!storedPlan) {

      alert(
        'Project plan has not been generated for this project yet.'
      );

      return;
    }

    this.router.navigate([
      '/project-plan-details',
      projectId
    ]);
  }

  generateProjectPlan(projectId: number): void {

    this.router.navigate([
      '/project-plan',
      projectId
    ]);
  }

  generateNewPlan(): void {

    this.router.navigate([
      '/generate-project-plan'
    ]);
  }

  goToProjects(): void {

    this.router.navigate([
      '/generate-project-plan'
    ]);
  }
}