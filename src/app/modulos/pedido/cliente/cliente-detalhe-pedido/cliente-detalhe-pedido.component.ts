import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-cliente-detalhe-pedido',
  templateUrl: './cliente-detalhe-pedido.component.html',
  styleUrls: ['./cliente-detalhe-pedido.component.css']
})
export class ClienteDetalhePedidoComponent extends BaseComponent implements OnInit {
  pedido!: any;
  constructor(route: Router, store: LocalStore, dialog: MatDialog) {
    super(route, store, dialog);
  }

  ngOnInit(): void {
    this.store.getData('pedido-cliente').subscribe(x => {
      if (!x) this.redirecionarPara('/pedido/novo');
      this.pedido = x;
    });
  }

  incrementarQuantidade(index: any) {
    this.pedido.produtos[index].qtd++;
  }

  decrementarQuantidade(index: any) {
    if (this.pedido.produtos[index].qtd > 1) this.pedido.produtos[index].qtd--;
  }

  removerItemPedido(index: any) {
    this.pedido.produtos.splice(index, 1);
  }

  proximo() {
    this.store.setData('pedido-cliente', this.pedido);
    this.redirecionarPara('/pedido/cliente/');
  }
}
