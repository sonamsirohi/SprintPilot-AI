import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SummarizeMeeting } from './summarize-meeting';

describe('SummarizeMeeting', () => {
  let component: SummarizeMeeting;
  let fixture: ComponentFixture<SummarizeMeeting>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummarizeMeeting],
    }).compileComponents();

    fixture = TestBed.createComponent(SummarizeMeeting);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
