import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RelatorioDespesasComponent } from './relatorio-despesas.component';

describe('RelatorioDespesasComponent', () => {
  let component: RelatorioDespesasComponent;
  let fixture: ComponentFixture<RelatorioDespesasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RelatorioDespesasComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(RelatorioDespesasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
