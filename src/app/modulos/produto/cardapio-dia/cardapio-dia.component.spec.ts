import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardapioDiaComponent } from './cardapio-dia.component';

describe('CardapioDiaComponent', () => {
  let component: CardapioDiaComponent;
  let fixture: ComponentFixture<CardapioDiaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CardapioDiaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardapioDiaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
