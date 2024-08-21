import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { PedidoModel } from 'src/app/core/models/pedido.model';
import { ProdutoModel } from 'src/app/core/models/produto.model';
import { AdmService } from 'src/app/core/services/adm.service';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-cliente-novo-pedido',
  templateUrl: './cliente-novo-pedido.component.html',
  styleUrls: ['./cliente-novo-pedido.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class ClienteNovoPedidoComponent extends BaseComponent implements OnInit {
  products: ProdutoModel[] = [];
  categories: any[] = [];
  cartItems: number[] = [];
  pedido!: PedidoModel;
  lojaOpen: boolean = true;
  selectedCategory: string = '';

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private produtoService: ProdutoService,
    private admService: AdmService
  ) {
    super(route, store, dialog);
    this.pedido = Object.assign({}, this.pedido);
  }

  ngOnInit(): void {
    this.pedido = this.pedido ?? Object.assign({}, this.pedido);
    this.pedido.produtos = [];
    this.carregarCategorias();
    this.obterProdutos();
    this.obterPedido();
    this.carregarLoja();
  }

  carregarCategorias() {
    this.produtoService.obterCategorias().subscribe(x => {
      this.categories = x.sort((a: any, b: any) => a.order - b.order).map(x => x.nome);
      this.selectedCategory = this.categories[0];
    });
  }

  selectCategory(category: string) {
    this.selectedCategory = category;
  }

  carregarLoja() {
    this.admService.obterLojas().subscribe((x: any) => { this.lojaOpen = x[0].status; });
  }

  obterPedido() {
    this.store.getData('pedido-cliente').subscribe(x => {
      if (x) this.pedido = x;
    });
  }

  obterProdutos() {
    this.produtoService.obterProdutosCardapioDia().subscribe(x => {
      this.products = x;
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
}
