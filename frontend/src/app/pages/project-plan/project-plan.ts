import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { Project } from '../../services/project';

@Component({
  selector: 'app-project-plan',
  imports: [
    CommonModule,
    Sidebar
  ],
  templateUrl: './project-plan.html',
  styleUrl: './project-plan.css'
})
export class ProjectPlan implements OnInit {

  projectId: number = 0;
  plan: any = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private projectService: Project
  ) {}

  ngOnInit(): void {
    this.projectId = Number(
      this.route.snapshot.paramMap.get('projectId')
    );

    this.loadGeneratedPlan();
  }

  viewProjectPlan(): void {
  if (!this.projectId) {
    alert('Invalid project ID.');
    return;
  }

  this.router.navigate([
  '/project-plans'
]);
}

  loadGeneratedPlan(): void {
  const storedPlan = sessionStorage.getItem(
    `generatedProjectPlan_${this.projectId}`
  );

  if (!storedPlan) {
    alert('No generated project plan found for this project.');
    this.router.navigate([
      '/generate-project-plan'
    ]);
    return;
  }

  try {
    this.plan = JSON.parse(storedPlan);

    console.log(
      'LOADED AI PLAN:',
      this.plan
    );

    console.log(
      'OVERVIEW:',
      this.plan?.overview
    );

    console.log(
      'REQUIREMENTS:',
      this.plan?.requirements
    );

    console.log(
      'TIMELINE:',
      this.plan?.project_timeline
    );

    this.loading = false;
    this.cdr.detectChanges();

  } catch (error) {
    console.error(
      'Failed to parse AI plan:',
      error
    );

    alert(
      'Unable to load project plan.'
    );

    this.loading = false;
    this.cdr.detectChanges();
  }
}

  

  toArray(value: any): any[] {
  if (Array.isArray(value)) {
    return value;
  }

  if (value && typeof value === 'object') {
    const values = Object.values(value);

    if (values.every(item => Array.isArray(item))) {
      return values.flat();
    }

    return Object.entries(value).map(([key, val]) => ({
      key,
      value: val
    }));
  }

  if (
    value !== null &&
    value !== undefined &&
    value !== ''
  ) {
    return [value];
  }

  return [];
}

  getText(value: any): string {
    if (
      value === null ||
      value === undefined
    ) {
      return '';
    }

    if (typeof value === 'string') {
      return value;
    }

    if (typeof value === 'number') {
      return String(value);
    }

    if (Array.isArray(value)) {
      return value
        .map(item => this.getText(item))
        .join(', ');
    }

    if (typeof value === 'object') {
      return (
        value.text ||
        value.description ||
        value.name ||
        value.title ||
        ''
      );
    }

    return '';
  }

  getProjectName(): string {
    const overview = this.plan?.overview;

    if (!overview) {
      return '';
    }

    return (
      overview.project_name ||
      overview.projectName ||
      overview.name ||
      overview.project ||
      ''
    );
  }

  getTargetOutcome(): string {
    const overview = this.plan?.overview;

    if (!overview) {
      return '';
    }

    return (
      overview.target_outcome ||
      overview.targetOutcome ||
      overview.outcome ||
      overview.goal ||
      overview.expected_outcome ||
      overview.business_outcome ||
      ''
    );
  }

  getOverviewSummary(): string {
    const overview = this.plan?.overview;

    if (!overview) {
      return '';
    }

    return (
      overview.summary ||
      overview.description ||
      overview.project_summary ||
      ''
    );
  }

  getObjectiveText(
    objective: any
  ): string {
    if (
      typeof objective === 'string'
    ) {
      return objective;
    }

    return (
      objective?.objective ||
      objective?.description ||
      objective?.name ||
      ''
    );
  }

  getSuccessCriteria(
    objective: any
  ): string {
    if (
      typeof objective === 'string'
    ) {
      return '';
    }

    return (
      objective?.success_criteria ||
      objective?.successCriteria ||
      ''
    );
  }

  getRequirementId(
    requirement: any
  ): string {
    if (
      typeof requirement === 'string'
    ) {
      return '';
    }

    return (
      requirement?.id ||
      requirement?.requirement_id ||
      ''
    );
  }

  getRequirementName(
    requirement: any
  ): string {
    if (
      typeof requirement === 'string'
    ) {
      return requirement;
    }

    return (
      requirement?.name ||
      requirement?.title ||
      requirement?.requirement ||
      ''
    );
  }

  getRequirementDescription(
    requirement: any
  ): string {
    if (
      typeof requirement === 'string'
    ) {
      return requirement;
    }

    return (
      requirement?.description ||
      requirement?.details ||
      requirement?.requirement_description ||
      ''
    );
  }

  getRequirementType(
    requirement: any
  ): string {
    if (
      typeof requirement === 'string'
    ) {
      return '';
    }

    return (
      requirement?.type ||
      requirement?.category ||
      ''
    );
  }

  getRequirementPriority(
    requirement: any
  ): string {
    if (
      typeof requirement === 'string'
    ) {
      return '';
    }

    return (
      requirement?.priority ||
      ''
    );
  }

  getTimelinePeriod(item: any): string {
  return (
    item?.date_range ||
    item?.date ||
    item?.period ||
    item?.timeline ||
    ''
  );
}

getTimelineMilestone(item: any): string {
  return (
    item?.phase ||
    item?.milestone ||
    item?.name ||
    item?.title ||
    ''
  );
}

getActivities(activities: any): string[] {
  if (Array.isArray(activities)) {
    return activities.map(item => this.getText(item));
  }

  if (typeof activities === 'string') {
    return [activities];
  }

  if (
    activities !== null &&
    typeof activities === 'object'
  ) {
    return Object.values(activities)
      .map(item => this.getText(item));
  }

  return [];
}

getTimelineMilestones(item: any): string[] {
  if (Array.isArray(item?.milestones)) {
    return item.milestones.map(
      (milestone: any) => this.getText(milestone)
    );
  }

  return [];
}

  getBacklogName(
    item: any
  ): string {
    if (
      typeof item === 'string'
    ) {
      return item;
    }

    return (
      item?.name ||
      item?.title ||
      item?.description ||
      ''
    );
  }

  getBacklogDescription(
    item: any
  ): string {
    if (
      typeof item === 'string'
    ) {
      return '';
    }

    return (
      item?.description ||
      ''
    );
  }

  getBacklogPriority(
    item: any
  ): string {
    if (
      typeof item === 'string'
    ) {
      return '';
    }

    return (
      item?.priority ||
      ''
    );
  }

  getEpicCount(): number {
    return this.toArray(
      this.plan?.epics
    ).length;
  }

  getTaskCount(): number {
    return this.toArray(
      this.plan?.tasks
    ).length;
  }

  getSprintCount(): number {
    return this.toArray(
      this.plan?.sprints
    ).length;
  }

  goBack(): void {
    this.router.navigate([
      '/generate-project-plan'
    ]);
  }

  createPlan(): void {
  if (!this.plan) {
    alert('No project plan available.');
    return;
  }

  if (!this.projectId) {
    alert('Invalid project ID.');
    return;
  }

  const confirmed = confirm(
    'Are you sure you want to create this project plan? The generated sprints and tasks will be saved.'
  );

  if (!confirmed) {
    return;
  }

  this.loading = true;

  this.projectService
    .createProjectPlan(
      this.projectId,
      this.plan
    )
    .subscribe({
      next: (response: any) => {
        console.log(
          'PROJECT PLAN CREATED:',
          response
        );

        this.loading = false;

        alert(
          `Project plan created successfully!\n\nSprints created: ${response.sprint_count}\nTasks created: ${response.task_count}`
        );

        this.router.navigate([
  '/project-plan-details',
  this.projectId
]);
      },

      error: (error) => {
        console.error(
          'CREATE PROJECT PLAN ERROR:',
          error
        );

        this.loading = false;

        let message =
          'Unable to create project plan.';

        if (error?.error?.detail) {
          message = error.error.detail;
        }

        alert(message);
      }
    });
}


}