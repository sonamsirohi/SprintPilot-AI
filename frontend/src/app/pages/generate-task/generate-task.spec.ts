import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GenerateTask } from './generate-task';

describe('GenerateTask', () => {
  let component: GenerateTask;
  let fixture: ComponentFixture<GenerateTask>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenerateTask],
    }).compileComponents();

    fixture = TestBed.createComponent(GenerateTask);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
