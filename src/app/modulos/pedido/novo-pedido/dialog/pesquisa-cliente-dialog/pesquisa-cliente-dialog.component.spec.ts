import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PesquisaClienteDialogComponent } from './pesquisa-cliente-dialog.component';

describe('PesquisaClienteDialogComponent', () => {
  let component: PesquisaClienteDialogComponent;
  let fixture: ComponentFixture<PesquisaClienteDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PesquisaClienteDialogComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(PesquisaClienteDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
