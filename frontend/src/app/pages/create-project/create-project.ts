import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { FormsModule } from '@angular/forms';
import { Project } from '../../services/project';
import { Topbar } from '../topbar/topbar';

@Component({
  imports: [Sidebar, FormsModule, Topbar],
  selector: 'app-create-project',
  styleUrl: './create-project.css',
  templateUrl: './create-project.html',
})
export class CreateProject {
  project = {
    name: '',
    description: '',
    project_type: '',
    methodology: '',
    start_date: '',
    target_end_date: '',
    priority: 'Medium',
    status: 'Planning',
    generate_ai_plan: true
  };

  constructor(
    private projectService: Project,
    private router: Router
  ) {}

  createProject() {

    // Required fields
    if (
      !this.project.name.trim() ||
      !this.project.project_type ||
      !this.project.methodology
    ) {
      alert(
        'Please fill in Project Name, Project Type and Methodology.'
      );
      return;
    }

    // Date validation
    if (
      this.project.start_date &&
      this.project.target_end_date &&
      this.project.target_end_date < this.project.start_date
    ) {
      alert('Target End Date cannot be before Start Date.');
      return;
    }

    this.projectService.createProject(this.project).subscribe({

      next: (response) => {

        console.log(
          'Project created successfully:',
          response
        );

        alert('Project created successfully!');

        this.router.navigate(['/projects']);
      },

      error: (error) => {

        console.error(
          'Project creation failed:',
          error
        );

        if (error.error?.detail) {
          alert(error.error.detail);
        } else {
          alert(
            'Failed to create project. Please try again.'
          );
        }
      }

    });
  }

  cancel() {
    this.router.navigate(['/dashboard']);
  }
}
