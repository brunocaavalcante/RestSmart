import { AfterViewInit, Component, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-detalhe-despesa',
  templateUrl: './detalhe-despesa.component.html',
  styleUrls: ['./detalhe-despesa.component.css']
})
export class DetalheDespesaComponent extends BaseComponent implements AfterViewInit {
  @Input() inputData: any;

  constructor(router: Router, store: LocalStore, dialog: MatDialog) {
    super(router, store, dialog);
  }
  ngAfterViewInit(): void {
    console.log(this.inputData);
  }

}
