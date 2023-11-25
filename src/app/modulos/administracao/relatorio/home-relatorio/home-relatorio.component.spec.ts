import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeRelatorioComponent } from './home-relatorio.component';

describe('HomeRelatorioComponent', () => {
  let component: HomeRelatorioComponent;
  let fixture: ComponentFixture<HomeRelatorioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HomeRelatorioComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeRelatorioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
