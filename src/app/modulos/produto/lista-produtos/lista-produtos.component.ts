import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { BaseComponent } from 'src/app/core/components/base.component';
import { CategoriaProdutoModel, ProdutoModel } from 'src/app/core/models/produto.model';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-lista-produtos',
  templateUrl: './lista-produtos.component.html',
  styleUrls: ['./lista-produtos.component.css']
})
export class ListaProdutosComponent extends BaseComponent implements OnInit {

  opcaoSelecionada: string = 'Refeições';
  lista$: Observable<ProdutoModel[]>;
  listaFiltrada$: BehaviorSubject<ProdutoModel[]> = new BehaviorSubject<ProdutoModel[]>([]);
  listaCategorias: CategoriaProdutoModel[] = [];

  constructor(router: Router, store: LocalStore, private service: ProdutoService) {
    super(router, store);
    this.lista$ = this.store.getData('produtos');
  }

  ngOnInit(): void {
    this.lista$.subscribe(value => {
      if (!value) {
        this.service.obterTodosProdutos().subscribe(produtos => {
          this.listaFiltrada$.next(produtos);
          this.store.setData('produtos', produtos);
        });
      } else {
        this.listaFiltrada$.next(value);
      }

      if (this.listaCategorias.length == 0) this.carregaCategoriasProduto();
    });
  }

  carregaCategoriasProduto() {
    this.service.obterCategorias().subscribe(x => {
      this.listaCategorias = x.reverse();
      this.listaCategorias.unshift({ id: '1', nome: 'Todos', ativa: true });
    });
  }

  onFilterChange(categoria: any) {
    this.lista$.subscribe(produtos => {
      if (categoria.nome == "Todos") {
        this.listaFiltrada$.next(produtos);
      } else {
        const listaFiltrada = produtos.filter(produto => produto.categoriaProduto.id == categoria.id);
        this.listaFiltrada$.next(listaFiltrada);
      }
    });
  }

  editar(item: any) {
    if (item) {
      this.store.setData('produto', item);
      this.router.navigate(['/produto/cadastro']);
    }
  }
}
