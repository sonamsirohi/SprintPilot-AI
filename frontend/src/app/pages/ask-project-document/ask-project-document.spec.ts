import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AskProjectDocument } from './ask-project-document';

describe('AskProjectDocument', () => {
  let component: AskProjectDocument;
  let fixture: ComponentFixture<AskProjectDocument>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AskProjectDocument],
    }).compileComponents();

    fixture = TestBed.createComponent(AskProjectDocument);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
