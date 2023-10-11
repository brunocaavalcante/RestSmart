import { AfterViewInit, Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-detalhe-produto',
  templateUrl: './detalhe-produto.component.html',
  styleUrls: ['./detalhe-produto.component.css']
})
export class DetalheProdutoComponent extends BaseComponent {
  @Input() inputData: any;

  constructor(route: Router, store: LocalStore) {
    super(route, store);
  }
}
