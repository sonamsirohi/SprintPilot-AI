import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GenerateProjectPlan } from './generate-project-plan';

describe('GenerateProjectPlan', () => {
  let component: GenerateProjectPlan;
  let fixture: ComponentFixture<GenerateProjectPlan>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenerateProjectPlan],
    }).compileComponents();

    fixture = TestBed.createComponent(GenerateProjectPlan);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
