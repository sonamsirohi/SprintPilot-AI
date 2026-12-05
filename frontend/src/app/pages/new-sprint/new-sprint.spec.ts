import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewSprint } from './new-sprint';

describe('NewSprint', () => {
  let component: NewSprint;
  let fixture: ComponentFixture<NewSprint>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewSprint],
    }).compileComponents();

    fixture = TestBed.createComponent(NewSprint);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
