import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { Sprint } from '../../services/sprint';
import { Task } from '../../services/task';
import { SprintBoard } from '../sprint-board/sprint-board';
import { Topbar } from '../topbar/topbar';


@Component({
  selector: 'app-sprint-planning',
  imports: [
    RouterLink,
    Sidebar, Topbar
  ],
  templateUrl: './sprint-planning.html',
  styleUrl: './sprint-planning.css'
})
export class SprintPlanning implements OnInit {

  currentSprint: any = null;
  previousSprints: any[] = [];
  allTasks: any[] = [];
  backlogTasks: any[] = [];
  sprintTasks: any[] = [];
  teamMembers: any[] = [];
  selectedSprintId: number | null = null;
  loading = true;

  constructor(
    private sprintService: Sprint,
    private taskService: Task,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadSprintPlanning();
  }

  loadSprintPlanning(): void {
    this.loading = true;
    this.sprintService.getSprints().subscribe({
      next: (sprints: any[]) => {
        console.log('ALL SPRINTS:', sprints);
        
        this.currentSprint =
          sprints.find(
            sprint => sprint.is_active === true)
          ||
          sprints[0] || null;
        console.log('CURRENT SPRINT:', this.currentSprint);
        /*
         * Previous / non-active sprints
         */
        this.previousSprints =
          sprints.filter(
            sprint =>
              !this.currentSprint ||
              sprint.id !== this.currentSprint.id
          );
        console.log(
          'CURRENT SPRINT:',
          this.currentSprint
        );
        console.log(
          'PREVIOUS SPRINTS:',
          this.previousSprints
        );
       
        if (!this.currentSprint && sprints.length > 0) {
          this.currentSprint = sprints[0];
          this.previousSprints =
            sprints.slice(1);
        }
        /*
         * Load tasks
         */
        this.loadTasks();
      },
      error: (error) => {
        console.error(
          'Failed to load sprints:',
          error
        );
        alert('Unable to load sprint data.');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadTasksForSprint(sprintId: number): void {
    this.loading = true;
    this.taskService.getProjectTasks(
      this.currentSprint.project_id
    ).subscribe({
      next: (tasks: any[]) => {
        console.log(
          'PROJECT TASKS:',
          tasks
        );
        this.allTasks = tasks;
        /*
         * Backlog tasks
         */
        this.backlogTasks = tasks.filter(
          task =>
            task.sprint === 'Backlog' ||
            !task.sprint
        );
        /*
         * Tasks belonging to selected sprint
         */
        this.sprintTasks = tasks.filter(
          task =>
            task.sprint ===
            this.currentSprint.name
        );
        this.calculateTeamCapacity();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(
          'Failed to load sprint tasks:',
          error
        );
        alert('Unable to load sprint tasks.');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
  selectSprint(sprint: any): void {
    this.currentSprint = sprint;
    this.selectedSprintId = sprint.id;
    this.loadTasksForSprint(sprint.id);
  }

  loadTasks(): void {
    this.taskService.getTasks().subscribe({
      next: (tasks: any[]) => {
        console.log('ALL TASKS:', tasks);
        this.allTasks = tasks;
        // Product Backlog
        this.backlogTasks = tasks.filter(
          task =>
            task.sprint === 'Backlog' ||
            !task.sprint
        );
        // Current/selected Sprint Tasks
        this.sprintTasks = tasks.filter(
          task =>
            this.currentSprint &&
            task.sprint === this.currentSprint.name
        );
        this.calculateTeamCapacity();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(
          'Failed to load tasks:',
          error
        );
        alert('Unable to load tasks.');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getCompletedTaskCount(): number {
    return this.sprintTasks.filter(
      task =>
        task.status === 'Done' ||
        task.status === 'Completed'
    ).length;
  }
  getSprintTaskCount(): number {
    return this.sprintTasks.length;
  }

  getSprintProgress(): number {
    const total =
      this.getSprintTaskCount();
    if (total === 0) {
      return 0;
    }
    const completed =
      this.getCompletedTaskCount();
    return Math.round(
      (completed / total) * 100
    );
  }

  getSprintStoryPoints(): number {
    return this.sprintTasks.reduce(
      (total, task) =>
        total +
        Number(task.story_points || 0),
      0
    );
  }

  getCompletedStoryPoints(): number {
    return this.sprintTasks
      .filter(
        task =>
          task.status === 'Done' ||
          task.status === 'Completed'
      )
      .reduce(
        (total, task) =>
          total +
          Number(task.story_points || 0),
        0
      );
  }

  getDaysLeft(): number {
    if (
      !this.currentSprint ||
      !this.currentSprint.end_date
    ) {
      return 0;
    }
    const today =
      new Date();
    const endDate =
      new Date(
        this.currentSprint.end_date
      );
    /*
     * Remove time portion
     */
    today.setHours(
      0, 0, 0, 0
    );
    endDate.setHours(
      0, 0, 0, 0
    );
    const difference =
      endDate.getTime() -
      today.getTime();
    const days =
      Math.ceil(
        difference /
        (1000 * 60 * 60 * 24)
      );
    return Math.max(
      0,
      days
    );
  }
  getSprintDateRange(): string {
    if (!this.currentSprint) {
      return '';
    }
    const start =
      this.formatDate(
        this.currentSprint.start_date
      );
    const end =
      this.formatDate(
        this.currentSprint.end_date
      );
    if (!end) {
      return start;
    }
    return `${start} – ${end}`;
  }

  formatDate(date: string | null): string {
    if (!date) {
      return '';
    }
    const parsedDate =
      new Date(date);
    return parsedDate.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }
    );
  }

  calculateTeamCapacity(): void {
    const memberMap =
      new Map<number, any>();
  
    for (
      const task of this.sprintTasks
    ) {
      if (
        !task.assignee_id
      ) {
        continue;
      }
      if (
        !memberMap.has(
          task.assignee_id
        )
      ) {
        memberMap.set(
          task.assignee_id,
          {
            id: task.assignee_id,
            name:
              task.assignee_name ||
              'Unknown',
            plannedPoints: 0,
            completedPoints: 0
          }
        );
      }
      const member =
        memberMap.get(
          task.assignee_id
        );
      member.plannedPoints +=
        Number(
          task.story_points || 0
        );
      if (
        task.status === 'Done' ||
        task.status === 'Completed'
      ) {
        member.completedPoints +=
          Number(
            task.story_points || 0
          );
      }
    }
    this.teamMembers =
      Array.from(
        memberMap.values()
      );
    this.cdr.detectChanges();
  }
  
  getMemberCapacity(
    member: any
  ): number {
    if (
      !member.plannedPoints
    ) {
      return 0;
    }
    return Math.round(
      (
        member.completedPoints /
        member.plannedPoints
      ) * 100
    );
  }

  getInitial(
    name: string
  ): string {
    if (!name) {
      return '?';
    }
    return name
      .charAt(0)
      .toUpperCase();
  }

  generateSprintPlan(): void {
    alert(
      'AI Sprint Planner will be integrated here.'
    );
  }

  addTask(): void {
    console.log(
      'Navigate to create task'
    );
  }

  viewBoard(): void {
    console.log(
      'View sprint board'
    );
  }

  manageTeam(): void {
    console.log(
      'Manage sprint team'
    );
  }
}