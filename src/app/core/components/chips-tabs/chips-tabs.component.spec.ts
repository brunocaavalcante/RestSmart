import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChipsTabsComponent } from './chips-tabs.component';

describe('ChipsTabsComponent', () => {
  let component: ChipsTabsComponent;
  let fixture: ComponentFixture<ChipsTabsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChipsTabsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ChipsTabsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
