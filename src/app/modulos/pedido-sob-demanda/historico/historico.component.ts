import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-historico',
  standalone: true,
  imports: [],
  templateUrl: './historico.component.html',
  styleUrl: './historico.component.css'
})
export class HistoricoComponent extends BaseComponent {
  constructor(router: Router, store: LocalStore, dialog: MatDialog) {
    super(router, store, dialog);
  }
}
