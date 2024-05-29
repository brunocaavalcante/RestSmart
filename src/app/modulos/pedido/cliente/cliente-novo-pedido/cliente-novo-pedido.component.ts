import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { PedidoModel } from 'src/app/core/models/pedido.model';
import { ProdutoModel } from 'src/app/core/models/produto.model';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-cliente-novo-pedido',
  templateUrl: './cliente-novo-pedido.component.html',
  styleUrls: ['./cliente-novo-pedido.component.css']
})
export class ClienteNovoPedidoComponent extends BaseComponent implements OnInit {
  products: ProdutoModel[] = [];
  categories: any[] = [];
  filteredProducts: ProdutoModel[] = [];
  cartItems: number[] = [];
  pedido!: PedidoModel;

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private produtoService: ProdutoService) {
    super(route, store, dialog);
    this.pedido = Object.assign({}, this.pedido);
  }

  ngOnInit(): void {
    this.pedido = this.pedido ?? Object.assign({}, this.pedido);
    this.pedido.produtos = [];
    this.obterProdutos();
    this.obterPedido();
  }

  obterPedido() {
    this.store.getData('pedido-cliente').subscribe(x => {
      if (x) this.pedido = x;
    });
  }

  obterProdutos() {
    this.produtoService.obterProdutosCardapioDia().subscribe(x => {
      this.products = x;
      this.filteredProducts = this.products;
      this.categories = [...new Set(x.map(product => product.categoriaProduto.nome))];

      this.filteredProducts.sort((a, b) => {
        return this.categories.indexOf(a.categoriaProduto.nome) - this.categories.indexOf(b.categoriaProduto.nome);
      });
    });
  }

  getProductsByCategory(category: string) {
    return this.products.filter(product => product.categoriaProduto.nome === category);
  }

  adicionarItemPedido(item: any) {
    if (item) {
      var jaExiste = this.pedido.produtos.find((x: { nome: any; }) => x.nome == item.nome);

      if (jaExiste) {
        this.openDialog('Atenção', "Item já foi adicionado ao pedido", DialogType.Aviso);
      } else {
        item.qtd = 1;
        this.pedido.produtos.push(item);
      }
    }
  }

  irParaInfoCliente() {
    if (this.pedido.produtos.length > 0) {
      this.store.setData('pedido-cliente', this.pedido);
      this.redirecionarPara('/pedido/detalhe');
    } else {
      this.openDialog('Atenção', "Adicione pelo menos um produto para continuar!", DialogType.Aviso);
    }
  }

  applyFilter(text: any): void {
    if (text && text != "") {
      this.filteredProducts = this.products.filter(product =>
        product.nome.toLowerCase().includes(text.toLowerCase())
      );
    } else {
      this.filteredProducts = this.products;
    }
  }
}
