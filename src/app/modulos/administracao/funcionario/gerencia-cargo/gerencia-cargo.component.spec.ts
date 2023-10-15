import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GerenciaCargoComponent } from './gerencia-cargo.component';

describe('GerenciaCargoComponent', () => {
  let component: GerenciaCargoComponent;
  let fixture: ComponentFixture<GerenciaCargoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GerenciaCargoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GerenciaCargoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
