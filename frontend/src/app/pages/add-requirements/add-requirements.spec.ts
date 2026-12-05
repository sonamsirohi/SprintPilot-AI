import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddRequirements } from './add-requirements';

describe('AddRequirements', () => {
  let component: AddRequirements;
  let fixture: ComponentFixture<AddRequirements>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddRequirements],
    }).compileComponents();

    fixture = TestBed.createComponent(AddRequirements);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
