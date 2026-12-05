import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { Task } from '../../services/task';
import { Project } from '../../services/project';
import { User } from '../../services/user';
import { Sprint } from '../../services/sprint';
import { Topbar } from '../topbar/topbar';

@Component({
  imports: [
    Sidebar,
    FormsModule, Topbar
  ],
  selector: 'app-new-task',
  styleUrl: './new-task.css',
  templateUrl: './new-task.html',
})
export class NewTask implements OnInit {

  // =========================
  // DATABASE DATA
  // =========================

  projects: any[] = [];

  users: any[] = [];
  sprints: any[] = [];

  // =========================
  // TASK FORM
  // =========================

  task = {
    title: '',
    description: '',
    project_id: '',
    assignee_id: '',
    status: 'To Do',
    priority: 'Medium',
    due_date: '',
    story_points: null as number | null,
    sprint: 'Backlog',
    enhance_with_ai: true
  };


  constructor(
    private router: Router,
    private taskService: Task,
    private projectService: Project,
    private userService: User,
    private sprintService: Sprint
  ) {}


  // =========================
  // INITIAL LOAD
  // =========================

  ngOnInit(): void {

    this.loadProjects();

    this.loadUsers();

  }


  // =========================
  // LOAD PROJECTS
  // =========================

  loadProjects(): void {

    this.projectService.getProjects().subscribe({

      next: (response: any[]) => {

        console.log('PROJECTS:', response);

        this.projects = response;

      },

      error: (error) => {

        console.error(
          'Failed to load projects:',
          error
        );

        alert('Unable to load projects.');

      }

    });

  }

  loadSprints(projectId: number): void {

  this.sprints = [];

  this.task.sprint = 'Backlog';

  this.sprintService.getProjectSprints(projectId).subscribe({

    next: (response: any[]) => {

      console.log(
        'SPRINTS FOR PROJECT:',
        response
      );

      this.sprints = response;

    },

    error: (error) => {

      console.error(
        'Failed to load sprints:',
        error
      );

      alert('Unable to load sprints.');

    }

  });

}
onProjectChange(): void {

  if (!this.task.project_id) {

    this.sprints = [];

    this.task.sprint = 'Backlog';

    return;

  }

  this.loadSprints(
    Number(this.task.project_id)
  );

}

  // =========================
  // LOAD USERS
  // =========================

  loadUsers(): void {

    this.userService.getUsers().subscribe({

      next: (response: any[]) => {

        console.log('USERS:', response);

        this.users = response;

      },

      error: (error) => {

        console.error(
          'Failed to load users:',
          error
        );

        alert('Unable to load team members.');

      }

    });

  }


  // =========================
  // CREATE TASK
  // =========================

  createTask(): void {

    if (!this.task.title.trim()) {

      alert('Please enter task title.');

      return;

    }


    if (!this.task.project_id) {

      alert('Please select a project.');

      return;

    }


    if (!this.task.assignee_id) {

      alert('Please select a team member.');

      return;

    }


    const taskData = {

      title: this.task.title.trim(),

      description:
        this.task.description.trim() || null,

      project_id:
        Number(this.task.project_id),

      assignee_id:
        Number(this.task.assignee_id),

      status: this.task.status,

      priority: this.task.priority,

      due_date:
        this.task.due_date || null,

      story_points:
        this.task.story_points,

      sprint:
        this.task.sprint,

      enhance_with_ai:
        this.task.enhance_with_ai

    };


    console.log(
      'TASK DATA:',
      taskData
    );


    this.taskService.createTask(taskData).subscribe({

      next: (response) => {

        console.log(
          'Task created:',
          response
        );

        alert('Task created successfully.');

        this.router.navigate(['/tasks']);

      },

      error: (error) => {

        console.error(
          'Create task error:',
          error
        );

        if (error.error?.detail) {

          alert(error.error.detail);

        } else {

          alert('Unable to create task.');

        }

      }

    });

  }


  // =========================
  // CANCEL
  // =========================

  cancel(): void {

    this.router.navigate(['/tasks']);

  }

}