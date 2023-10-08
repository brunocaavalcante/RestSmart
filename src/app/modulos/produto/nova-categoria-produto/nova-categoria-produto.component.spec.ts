import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NovaCategoriaProdutoComponent } from './nova-categoria-produto.component';

describe('NovaCategoriaProdutoComponent', () => {
  let component: NovaCategoriaProdutoComponent;
  let fixture: ComponentFixture<NovaCategoriaProdutoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NovaCategoriaProdutoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NovaCategoriaProdutoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
