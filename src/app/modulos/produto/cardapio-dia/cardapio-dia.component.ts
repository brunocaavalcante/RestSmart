import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-cardapio-dia',
  templateUrl: './cardapio-dia.component.html',
  styleUrls: ['./cardapio-dia.component.css']
})
export class CardapioDiaComponent extends BaseComponent implements OnInit {
  listaBar: string[] = [];
  lista: any[] = [];
  listaProdutos: any[] = [];
  categories: any[] = [];

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private service: ProdutoService) {
    super(route, store, dialog);
  }

  ngOnInit(): void {
    this.obterProdutos();

    this.service.obterProdutosCardapioDia().subscribe(x => {
      this.lista = x;
      this.categories = [...new Set(x.map((p: any) => p.categoriaProduto.nome))];
    });
  }

  obterProdutos() {
    this.store.getData('produtos').subscribe(x => {
      if (x) {
        this.listaProdutos = x;
        this.listaBar = x.map((p: any) => p.nome);
      } else {
        this.service.obterTodosProdutos().subscribe(x => {
          this.store.setData('produtos', x);
        });
      }
    });
  }

  getProductsByCategory(category: any) {
    return this.lista.filter(product => product.categoriaProduto.nome === category);
  }

  incluirItemCardapio(produto: string) {
    if (produto) {
      var itemJaAdicionado = this.lista.find(x => x.nome == produto);
      if (itemJaAdicionado) {
        this.openDialog('Atenção!', 'Item já foi adicionado ao cardápio!', DialogType.Aviso);
      }
      else {
        var item = this.listaProdutos.find(x => x.nome == produto);

        if (item && !itemJaAdicionado) {
          this.service.incluirProdutoCardapioDia(item).then(x => {
            this.openDialog('Atenção!', 'Operação realizada com sucesso!', DialogType.Sucesso);
          })
            .catch(x => this.openDialog('Atenção!', 'Ocorreu um erro ao processar operação tente novamente!', DialogType.Erro));
        }
      }
    }
  }

  excluir(item: any) {
    if (item) {
      this.service.excluirProdutoCardapioDia(item).then(x => {
        this.openDialog('Atenção!', 'Operação realizada com sucesso!', DialogType.Sucesso);
      }).catch(x => {
        console.error(x);
        this.openDialog('Atenção!', 'Ocorreu um erro ao processar operação tente novamente!', DialogType.Erro)
      });
    }
  }
}
