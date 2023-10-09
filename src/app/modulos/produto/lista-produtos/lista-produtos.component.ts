import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { BaseComponent } from 'src/app/core/components/base.component';
import { ProdutoModel } from 'src/app/core/models/produto.model';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-lista-produtos',
  templateUrl: './lista-produtos.component.html',
  styleUrls: ['./lista-produtos.component.css']
})
export class ListaProdutosComponent extends BaseComponent implements OnInit {

  lista$: Observable<ProdutoModel[]>;

  constructor(router: Router, store: LocalStore, private service: ProdutoService) {
    super(router, store);
    this.lista$ = this.store.getData('produtos');
  }

  ngOnInit(): void {
    this.lista$.subscribe(value => {
      if (!value) {
        this.service.obterTodosProdutos().subscribe(produtos => {
          this.store.setData('produtos', produtos);
        });
      }
    });
  }

  formataValor(valor: number) {
    var value = 'R$ ' + valor.toLocaleString();
    return value.includes(',') ? value : value + ',00'
  }
}
