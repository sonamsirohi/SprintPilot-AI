import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectPlans } from './project-plans';

describe('ProjectPlans', () => {
  let component: ProjectPlans;
  let fixture: ComponentFixture<ProjectPlans>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectPlans],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectPlans);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
