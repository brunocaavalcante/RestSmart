import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { BaseComponent } from 'src/app/core/components/base.component';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent extends BaseComponent implements OnInit {

  listaCategorias: any[] = [];
  listaTipoPagemento: any[] = [];
  lista: any[] = [];

  constructor(private serviceCategoria: ProdutoService, private pedidoService: PedidoService, route: Router, store: LocalStore, dialog: MatDialog,
    private spinner: NgxSpinnerService) {
    super(route, store, dialog);
  }

  ngOnInit(): void {
    this.spinner.show();
    setTimeout(() => {
      this.carregaCategoriasProduto();
      this.carregarTipoPagamento();
      this.carregarPedidos();
      this.spinner.hide();
    });
  }

  carregaCategoriasProduto() {
    this.serviceCategoria.obterCategorias().subscribe(x => {
      this.listaCategorias = x.reverse();
    });
  }

  carregarPedidos() {
    this.pedidoService.obterPedidosPorData(new Date(), new Date())
      .subscribe(x => { this.lista = x; console.log(this.lista); });
  }

  carregarTipoPagamento() {
    this.pedidoService.obterTiposPagamento().subscribe(x => this.listaTipoPagemento = x);
  }

  retornaQtdCategoria(id: any) {
    // Filtrar de pedidos pela categoria
    const pedidosComCategoria = this.lista.filter(pedido => pedido.produtos.some((produto: any) => produto.categoriaProduto.id === id));

    // Contar a quantidade de produtos para a categoria desejada
    const qtdProdutos = pedidosComCategoria.reduce((total, pedido) => {
      pedido.produtos.forEach((produto: any) => {
        if (produto.categoriaProduto.id === id) {
          total += produto.qtd;
        }
      });
      return total;
    }, 0);

    return qtdProdutos;
  }

  retornaTotalPorTipoPagamento(id: any) {
    const listaAux = this.lista.filter(pedido => pedido.tipoPagamento.id == id);

    const valor = listaAux.reduce((total, item) => {
      total += item.valorTotal;
      return total;
    }, 0);

    return valor;
  }

  retornaTotalPagamento() {
    return this.lista.reduce((total, item) => {
      total += item.valorTotal;
      return total;
    }, 0);
  }

  retornaTotalPorStatus(status: any) {
    const listaAux = this.lista.filter(pedido => pedido.status == status);

    const valor = listaAux.reduce((total, item) => {
      total += item.valorTotal;
      return total;
    }, 0);

    return valor;
  }
}
