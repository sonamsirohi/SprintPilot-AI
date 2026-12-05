import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SprintSettings } from './sprint-settings';

describe('SprintSettings', () => {
  let component: SprintSettings;
  let fixture: ComponentFixture<SprintSettings>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SprintSettings],
    }).compileComponents();

    fixture = TestBed.createComponent(SprintSettings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
