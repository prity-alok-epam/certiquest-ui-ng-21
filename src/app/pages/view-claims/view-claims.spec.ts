import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewClaims } from './view-claims';

describe('ViewClaims', () => {
  let component: ViewClaims;
  let fixture: ComponentFixture<ViewClaims>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewClaims],
    }).compileComponents();

    fixture = TestBed.createComponent(ViewClaims);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
