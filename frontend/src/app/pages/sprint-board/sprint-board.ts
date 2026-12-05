import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { Sprint } from '../../services/sprint';
import { Task } from '../../services/task';

@Component({
  selector: 'app-sprint-board',
  imports: [Sidebar],
  templateUrl: './sprint-board.html',
  styleUrl: './sprint-board.css'
})
export class SprintBoard implements OnInit {

  sprintId!: number;
  sprint: any = null;

  allTasks: any[] = [];

  todoTasks: any[] = [];
  inProgressTasks: any[] = [];
  doneTasks: any[] = [];

  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private sprintService: Sprint,
    private taskService: Task,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.route.params.subscribe(params => {
  this.sprintId = Number(params['id']);

  if (!this.sprintId) {
    alert('Invalid sprint.');
    this.router.navigate(['/sprint-planning']);
    return;
  }

  this.loadSprint();
});
  }

  loadSprint(): void {

    this.sprintService.getSprint(this.sprintId).subscribe({

      next: (response: any) => {

        console.log('SPRINT:', response);

        this.sprint = response;

        this.loadTasks();
      },

      error: (error) => {

        console.error('Failed to load sprint:', error);

        alert(
          error.error?.detail ||
          'Unable to load sprint.'
        );

        this.router.navigate(['/sprint-planning']);
      }

    });
  }

  loadTasks(): void {
  this.loading = true;

  this.taskService.getTasks().subscribe({
    next: (tasks: any[]) => {

      console.log('ALL TASKS:', tasks);
      console.log('CURRENT SPRINT NAME:', this.sprint.name);

      const sprintTasks = tasks.filter(
        task => task.sprint === this.sprint.name
      );

      console.log('SPRINT TASKS:', sprintTasks);

      this.todoTasks = sprintTasks.filter(
        task => task.status === 'To Do'
      );

      this.inProgressTasks = sprintTasks.filter(
        task => task.status === 'In Progress'
      );

      this.doneTasks = sprintTasks.filter(
        task =>
          task.status === 'Done' ||
          task.status === 'Completed'
      );

      this.loading = false;
      this.cdr.detectChanges();
    },

    error: (error) => {
      console.error('Failed to load tasks:', error);
      alert('Unable to load sprint tasks.');
      this.loading = false;
      this.cdr.detectChanges();
    }
  });
}

  getTotalTasks(): number {

    return (
      this.todoTasks.length +
      this.inProgressTasks.length +
      this.doneTasks.length
    );
  }

  getTotalPoints(): number {

    return [
      ...this.todoTasks,
      ...this.inProgressTasks,
      ...this.doneTasks
    ].reduce(
      (total, task) =>
        total + Number(task.story_points || 0),
      0
    );
  }

  getCompletedPoints(): number {

    return this.doneTasks.reduce(
      (total, task) =>
        total + Number(task.story_points || 0),
      0
    );
  }

  getProgress(): number {

    const total = this.getTotalTasks();

    if (total === 0) {
      return 0;
    }

    return Math.round(
      (this.doneTasks.length / total) * 100
    );
  }

  getInitial(name: string): string {

    if (!name) {
      return '?';
    }

    return name.charAt(0).toUpperCase();
  }

  getPriorityClass(priority: string): string {

    if (!priority) {
      return '';
    }

    return priority.toLowerCase();
  }

  goBack(): void {

    this.router.navigate([
      '/sprint-planning'
    ]);
  }

  createTask(): void {

    this.router.navigate([
      '/new-task'
    ]);
  }

}