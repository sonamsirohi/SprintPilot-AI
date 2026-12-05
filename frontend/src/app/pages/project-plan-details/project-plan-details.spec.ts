import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectPlanDetails } from './project-plan-details';

describe('ProjectPlanDetails', () => {
  let component: ProjectPlanDetails;
  let fixture: ComponentFixture<ProjectPlanDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectPlanDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectPlanDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
