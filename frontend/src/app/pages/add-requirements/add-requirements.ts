import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { RequirementService } from '../../services/requirement';
import { Topbar } from '../topbar/topbar';

@Component({
  imports: [
    CommonModule,
    FormsModule,
    Sidebar, Topbar
  ],
  selector: 'app-add-requirements',
  styleUrl: './add-requirements.css',
  templateUrl: './add-requirements.html',
})
export class AddRequirements implements OnInit {

  projects: any[] = [];

  selectedProjectId: number | null = null;

  title = '';
  description = '';
  priority = 'Medium';
  status = 'Draft';

  creating = false;

  constructor(
    private router: Router,
    private requirementService: RequirementService
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.requirementService.getProjects().subscribe({
      next: (projects) => {

        this.projects = projects || [];

        if (this.projects.length > 0) {
          this.selectedProjectId = this.projects[0].id;
        }
      },

      error: (error) => {
        console.error(
          'Unable to load projects:',
          error
        );

        alert('Unable to load projects.');
      }
    });
  }

  createRequirement(): void {

    if (!this.title.trim()) {
      alert('Please enter a requirement title.');
      return;
    }

    if (!this.description.trim()) {
      alert('Please enter a requirement description.');
      return;
    }

    if (this.selectedProjectId === null) {
      alert('Please select a project.');
      return;
    }

    this.creating = true;

    const requirementData = {
      project_id: this.selectedProjectId,
      title: this.title.trim(),
      description: this.description.trim(),
      priority: this.priority,
      status: this.status
    };

    this.requirementService
      .createRequirement(requirementData)
      .subscribe({

        next: (response) => {

          console.log(
            'Requirement created:',
            response
          );

          this.creating = false;

          alert(
            `${response.requirement_code} created successfully.`
          );

          this.router.navigate(
            ['/requirements'],
            {
              queryParams: {
                projectId: this.selectedProjectId
              }
            }
          );
        },

        error: (error) => {

          console.error(
            'Requirement creation failed:',
            error
          );

          this.creating = false;

          alert(
            error?.error?.detail ||
            'Unable to create requirement.'
          );
        }
      });
  }

  cancel(): void {
    this.router.navigate(['/requirements']);
  }
}