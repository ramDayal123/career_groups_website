import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdcaDetailsComponent } from './adca-details.component';

describe('AdcaDetailsComponent', () => {
  let component: AdcaDetailsComponent;
  let fixture: ComponentFixture<AdcaDetailsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AdcaDetailsComponent]
    });
    fixture = TestBed.createComponent(AdcaDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
