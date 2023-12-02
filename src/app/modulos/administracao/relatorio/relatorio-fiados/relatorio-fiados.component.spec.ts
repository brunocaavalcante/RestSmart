import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RelatorioFiadosComponent } from './relatorio-fiados.component';

describe('RelatorioFiadosComponent', () => {
  let component: RelatorioFiadosComponent;
  let fixture: ComponentFixture<RelatorioFiadosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RelatorioFiadosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RelatorioFiadosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
