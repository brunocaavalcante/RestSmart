import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-novo-pedido',
  templateUrl: './novo-pedido.component.html',
  styleUrls: ['./novo-pedido.component.css']
})
export class NovoPedidoComponent extends BaseComponent {
  showFiller = false;
  pedido: any = { produtos: [] = [] };

  constructor(route: Router, store: LocalStore, dialog: MatDialog) {
    super(route, store, dialog);
  }

  adicionarItemPedido(item: any) {
    if (item) {
      this.pedido.produtos.push(item);
      console.log(this.pedido);
    }
  }

  removerItemPedido(index: any) {
    if (index) {
      this.pedido.produtos.splice(index, 1);
    }
  }
}
