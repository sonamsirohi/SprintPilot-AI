import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Sidebar } from '../../shared/sidebar/sidebar';

@Component({
  selector: 'app-project-plan-details',
  imports: [
    CommonModule,
    Sidebar
  ],
  templateUrl: './project-plan-details.html',
  styleUrl: './project-plan-details.css'
})
export class ProjectPlanDetails implements OnInit {
  projectId: number = 0;
  plan: any = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.projectId = Number(
      this.route.snapshot.paramMap.get('projectId')
    );

    this.loadPlan();
  }

  loadPlan(): void {
  const storageKey =
    `generatedProjectPlan_${this.projectId}`;

  const storedPlan =
    sessionStorage.getItem(storageKey);

  console.log('==============================');
  console.log('LOADING PROJECT PLAN DETAILS');
  console.log('PROJECT ID:', this.projectId);
  console.log('STORAGE KEY:', storageKey);
  console.log('STORED PLAN:', storedPlan);
  console.log('==============================');

  if (!storedPlan) {
    alert(
      'Project plan not found for this project.'
    );

    this.router.navigate([
      '/project-plans'
    ]);

    return;
  }

  try {
    this.plan = JSON.parse(storedPlan);

    console.log(
      'PROJECT PLAN DETAILS:',
      this.plan
    );

    console.log(
      'PLAN PROJECT ID:',
      this.plan?.overview?.project_id
    );

    console.log(
      'PLAN PROJECT NAME:',
      this.plan?.overview?.name
    );

    this.loading = false;
    this.cdr.detectChanges();

  } catch (error) {

    console.error(
      'Unable to load project plan:',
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

      if (
        values.length > 0 &&
        values.every(item => Array.isArray(item))
      ) {
        return values.flat();
      }

      return Object.entries(value).map(
        ([key, val]) => ({
          key,
          value: val
        })
      );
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
        .map((item: any) => this.getText(item))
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
    return (
      this.plan?.overview?.project_name ||
      this.plan?.overview?.projectName ||
      this.plan?.overview?.name ||
      ''
    );
  }

  getTargetOutcome(): string {
    return (
      this.plan?.overview?.target_outcome ||
      this.plan?.overview?.targetOutcome ||
      this.plan?.overview?.outcome ||
      this.plan?.overview?.goal ||
      ''
    );
  }

  getOverviewSummary(): string {
    return (
      this.plan?.overview?.summary ||
      this.plan?.overview?.description ||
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

  getTimelineMilestones(item: any): string[] {
    if (Array.isArray(item?.milestones)) {
      return item.milestones.map(
        (milestone: any) => this.getText(milestone)
      );
    }

    return [];
  }

  getActivities(value: any): string[] {
    if (Array.isArray(value)) {
      return value.map(
        (item: any) => this.getText(item)
      );
    }

    return [];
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

  goToProjects(): void {
    this.router.navigate(['/project-plans']);
  }

  goToSprintPlanning(): void {
    this.router.navigate(['/sprint-planning']);
  }

  goToProjectPlanning(): void {
    this.router.navigate(['/project-plans']);
  }
  

  goToTasks(): void {
    this.router.navigate(['/tasks']);
  }
}