import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectPlan } from './project-plan';

describe('ProjectPlan', () => {
  let component: ProjectPlan;
  let fixture: ComponentFixture<ProjectPlan>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectPlan],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectPlan);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
