import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { RouterLink } from '@angular/router';

import { Task } from '../../services/task';
import { FormsModule } from '@angular/forms';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { Topbar } from '../topbar/topbar';


@Component({
  selector: 'app-tasks',
  imports: [RouterLink, FormsModule, Sidebar, Topbar],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {

  // =========================
  // ALL TASKS
  // =========================
  tasks: any[] = [];

  // =========================
  // SEARCH
  // =========================
  searchText: string = '';
  Math = Math;

  // =========================
  // FILTERS
  // =========================
  selectedStatus: string = 'All Status';
  selectedProject: string = 'All Projects';
  selectedPriority: string = 'Priority';

  // =========================
  // SORT
  // =========================
  sortOption: string = 'Default';

  // =========================
  // PAGINATION
  // =========================
  currentPage: number = 1;
  itemsPerPage: number = 10;

  constructor(
    private taskService: Task,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadTasks();
  }

  // =========================
  // LOAD TASKS
  // =========================
  loadTasks(): void {

    console.log('Loading tasks...');

    this.taskService.getTasks().subscribe({

      next: (response: any[]) => {

        console.log('API RESPONSE:', response);

        console.log(
          'API TASK COUNT:',
          response.length
        );

        this.tasks = response.map(
          (task: any) => ({
            id: task.id,
            title: task.title,
            description: task.description,

            projectId: task.project_id,
            assigneeId: task.assignee_id,

            status: task.status,
            priority: task.priority,

            dueDate: task.due_date
              ? this.formatDate(task.due_date)
              : 'No due date',

            storyPoints: task.story_points,

            sprint: task.sprint,

            enhanceWithAi:
              task.enhance_with_ai,

            // UI fields
            type: task.sprint || 'Task',

            project:
              task.project_name ||
              'No Project',

            assignee:
              task.assignee_name ||
              'Unassigned'
          })
        );

        console.log(
          'FRONTEND TASKS:',
          this.tasks
        );

        console.log(
          'FRONTEND TASK COUNT:',
          this.tasks.length
        );

        this.currentPage = 1;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Failed to load tasks:',
          error
        );

        alert(
          'Unable to load tasks.'
        );
      }
    });
  }

  // =========================
  // FORMAT DATE
  // =========================
  formatDate(date: string): string {

    const dateObject =
      new Date(date);

    return dateObject.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }
    );
  }

  // =========================
  // SUMMARY COUNTS
  // =========================
  get totalTasks(): number {
    return this.tasks.length;
  }

  get inProgressTasks(): number {
    return this.tasks.filter(
      task =>
        task.status === 'In Progress'
    ).length;
  }

  get completedTasks(): number {
    return this.tasks.filter(
      task =>
        task.status === 'Completed' ||
        task.status === 'Done'
    ).length;
  }

  get dueSoonTasks(): number {

    const today = new Date();

    today.setHours(
      0,
      0,
      0,
      0
    );

    const nextSevenDays =
      new Date();

    nextSevenDays.setDate(
      today.getDate() + 7
    );

    nextSevenDays.setHours(
      23,
      59,
      59,
      999
    );

    return this.tasks.filter(
      task => {

        if (
          !task.dueDate ||
          task.dueDate === 'No due date'
        ) {
          return false;
        }

        const dueDate =
          new Date(task.dueDate);

        return (
          dueDate >= today &&
          dueDate <= nextSevenDays
        );
      }
    ).length;
  }

  // =========================
  // GET UNIQUE PROJECTS
  // =========================
  get projectOptions(): string[] {

    const projects =
      this.tasks
        .map(task => task.project)
        .filter(
          project =>
            project &&
            project !== 'No Project'
        );

    return [
      ...new Set(projects)
    ].sort();
  }

  // =========================
  // FILTERED TASKS
  // =========================
  get filteredTasks(): any[] {

    let result =
      [...this.tasks];

    // SEARCH
    const search =
      this.searchText
        .trim()
        .toLowerCase();

    if (search) {

      result =
        result.filter(task => {

          return (

            String(task.title || '')
              .toLowerCase()
              .includes(search)

            ||

            String(task.description || '')
              .toLowerCase()
              .includes(search)

            ||

            String(task.project || '')
              .toLowerCase()
              .includes(search)

            ||

            String(task.assignee || '')
              .toLowerCase()
              .includes(search)

            ||

            String(task.status || '')
              .toLowerCase()
              .includes(search)

            ||

            String(task.priority || '')
              .toLowerCase()
              .includes(search)

          );

        });
    }

    // STATUS FILTER
    if (
      this.selectedStatus !==
      'All Status'
    ) {

      result =
        result.filter(
          task =>
            task.status ===
            this.selectedStatus
        );
    }

    // PROJECT FILTER
    if (
      this.selectedProject !==
      'All Projects'
    ) {

      result =
        result.filter(
          task =>
            task.project ===
            this.selectedProject
        );
    }

    // PRIORITY FILTER
    if (
      this.selectedPriority !==
      'Priority'
    ) {

      result =
        result.filter(
          task =>
            task.priority ===
            this.selectedPriority
        );
    }

    // SORT
    switch (this.sortOption) {

      case 'Title A-Z':

        result.sort(
          (a, b) =>
            String(a.title || '')
              .localeCompare(
                String(b.title || '')
              )
        );

        break;

      case 'Title Z-A':

        result.sort(
          (a, b) =>
            String(b.title || '')
              .localeCompare(
                String(a.title || '')
              )
        );

        break;

      case 'Priority High-Low':

        result.sort(
          (a, b) =>
            this.priorityValue(
              b.priority
            ) -
            this.priorityValue(
              a.priority
            )
        );

        break;

      case 'Priority Low-High':

        result.sort(
          (a, b) =>
            this.priorityValue(
              a.priority
            ) -
            this.priorityValue(
              b.priority
            )
        );

        break;

      case 'Due Date':

        result.sort(
          (a, b) =>
            this.dateValue(
              a.dueDate
            ) -
            this.dateValue(
              b.dueDate
            )
        );

        break;

      case 'Newest':

        result.sort(
          (a, b) =>
            b.id - a.id
        );

        break;

      case 'Oldest':

        result.sort(
          (a, b) =>
            a.id - b.id
        );

        break;
    }

    return result;
  }

  // =========================
  // PRIORITY VALUE
  // =========================
  priorityValue(
    priority: string
  ): number {

    switch (
      String(priority)
        .toLowerCase()
    ) {

      case 'high':
        return 3;

      case 'medium':
        return 2;

      case 'low':
        return 1;

      default:
        return 0;
    }
  }

  // =========================
  // DATE VALUE
  // =========================
  dateValue(
    date: string
  ): number {

    if (
      !date ||
      date === 'No due date'
    ) {
      return Number.MAX_SAFE_INTEGER;
    }

    const parsed =
      new Date(date)
        .getTime();

    return isNaN(parsed)
      ? Number.MAX_SAFE_INTEGER
      : parsed;
  }

  // =========================
  // PAGINATED TASKS
  // =========================
  get paginatedTasks(): any[] {

    const filtered =
      this.filteredTasks;

    const startIndex =
      (this.currentPage - 1) *
      this.itemsPerPage;

    const endIndex =
      startIndex +
      this.itemsPerPage;

    return filtered.slice(
      startIndex,
      endIndex
    );
  }

  // =========================
  // TOTAL FILTERED TASKS
  // =========================
  get totalFilteredTasks(): number {
    return this.filteredTasks.length;
  }

  // =========================
  // TOTAL PAGES
  // =========================
  get totalPages(): number {

    return Math.ceil(
      this.totalFilteredTasks /
      this.itemsPerPage
    );
  }

  // =========================
  // PAGE NUMBERS
  // =========================
  get pageNumbers(): (number | string)[] {

  const total = this.totalPages;
  const current = this.currentPage;

  if (total <= 7) {
    return Array.from(
      { length: total },
      (_, index) => index + 1
    );
  }

  if (current <= 4) {
    return [
      1,
      2,
      3,
      4,
      '...',
      total
    ];
  }

  if (current >= total - 3) {
    return [
      1,
      '...',
      total - 3,
      total - 2,
      total - 1,
      total
    ];
  }

  return [
    1,
    '...',
    current - 1,
    current,
    current + 1,
    '...',
    total
  ];
}

  // =========================
  // GO TO PAGE
  // =========================
  goToPage(
    page: number
  ): void {

    if (
      page < 1 ||
      page > this.totalPages
    ) {
      return;
    }

    this.currentPage =
      page;

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // =========================
  // PREVIOUS PAGE
  // =========================
  previousPage(): void {

    if (
      this.currentPage > 1
    ) {

      this.currentPage--;

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  }

  // =========================
  // NEXT PAGE
  // =========================
  nextPage(): void {

    if (
      this.currentPage <
      this.totalPages
    ) {

      this.currentPage++;

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  }

  // =========================
  // SEARCH CHANGE
  // =========================
  onSearchChange(): void {

    this.currentPage = 1;
  }

  // =========================
  // STATUS FILTER
  // =========================
  onStatusChange(): void {

    this.currentPage = 1;
  }

  // =========================
  // PROJECT FILTER
  // =========================
  onProjectChange(): void {

    this.currentPage = 1;
  }

  // =========================
  // PRIORITY FILTER
  // =========================
  onPriorityChange(): void {

    this.currentPage = 1;
  }

  // =========================
  // SORT CHANGE
  // =========================
  onSortChange(): void {

    this.currentPage = 1;
  }

}