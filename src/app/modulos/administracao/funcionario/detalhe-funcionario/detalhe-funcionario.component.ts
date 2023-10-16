import { Component, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-detalhe-funcionario',
  templateUrl: './detalhe-funcionario.component.html',
  styleUrls: ['./detalhe-funcionario.component.css']
})
export class DetalheFuncionarioComponent extends BaseComponent {
  @Input() inputData: any;

  constructor(router: Router, store: LocalStore, dialog: MatDialog) {
    super(router, store, dialog);
  }
}
