import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MenuSideResumeComponent } from './menu-side-resume.component';

describe('MenuSideResumeComponent', () => {
  let component: MenuSideResumeComponent;
  let fixture: ComponentFixture<MenuSideResumeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MenuSideResumeComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MenuSideResumeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
