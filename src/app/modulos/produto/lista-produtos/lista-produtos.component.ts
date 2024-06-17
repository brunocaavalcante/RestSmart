import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, Observable } from 'rxjs';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogConfirmComponent } from 'src/app/core/components/dialogs/dialog-confirm/dialog-confirm.component';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { CategoriaProdutoModel, ProdutoModel } from 'src/app/core/models/produto.model';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { DetalheProdutoComponent } from '../detalhe-produto/detalhe-produto.component';

@Component({
  selector: 'app-lista-produtos',
  templateUrl: './lista-produtos.component.html',
  styleUrls: ['./lista-produtos.component.css']
})
export class ListaProdutosComponent extends BaseComponent implements OnInit {

  opcaoSelecionada: string = 'Refeições';
  lista$: Observable<ProdutoModel[]>;
  itens: any[] = [];
  listaFiltrada$: BehaviorSubject<ProdutoModel[]> = new BehaviorSubject<ProdutoModel[]>([]);
  listaCategorias: CategoriaProdutoModel[] = [];

  @Input()
  showBtnNovoProduto: boolean = true;

  @Output()
  adicionarProdutoPedido = new EventEmitter<any>();

  constructor(router: Router, store: LocalStore, private storage: AngularFireStorage, private service: ProdutoService,
    dialog: MatDialog, private spinner: NgxSpinnerService) {
    super(router, store, dialog);
    this.lista$ = this.store.getData('produtos');
  }

  ngOnInit(): void {
    this.spinner.show();
    this.lista$.subscribe(value => {
      if (!value) {
        this.service.obterTodosProdutos().subscribe(produtos => {
          this.listaFiltrada$.next(produtos);
          this.store.setData('produtos', produtos);
        });
      } else {
        this.listaFiltrada$.next(value);
        this.itens = value.map(x => x.nome);
      }

      if (this.listaCategorias.length == 0) this.carregaCategoriasProduto();
      this.spinner.hide();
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

  detalhes(item: any) {
    const componentType = DetalheProdutoComponent;
    const inputData = item;
    this.openCustomDialog({ componentType, inputData });
  }

  pesquisar(item: any) {
    this.lista$.subscribe(produtos => {
      if (item == "") {
        this.listaFiltrada$.next(produtos);
      } else {
        const listaFiltrada = produtos.filter(produto => produto.nome.toLocaleUpperCase().includes(item.toLocaleUpperCase()));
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

  excluir(item: any) {
    if (!this.usuario) {
      this.openDialog("Alerta!", "Sessão expirada, faça o login novamente.", DialogType.Aviso);
      this.router.navigate(['/usuario/login']);
    }
    else if (item) {
      this.openDialogConfirmarExclusao(item);
    }
  }

  adicionarAoPedido(item: any) {
    if (item) this.adicionarProdutoPedido.emit(item);
  }

  removeImage(item: any) {
    if (item.refImagem)
      this.storage.ref(item.refImagem).delete();
  }

  openDialogConfirmarExclusao(item: any): void {
    const data: DialogData = {
      title: 'Deseja excluir o produto? A exclusão sera permanente.',
      okButton: 'EXCLUIR',
      cancelButton: 'CANCELAR',
    };

    const dialogRef = this.dialog.open(DialogConfirmComponent, { width: '500px', data: data });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.spinner.show();

        this.service.excluirProduto(item).then(() => {
          this.removeImage(item);
          this.openDialog("Operação efetuada com sucesso!", "", DialogType.Sucesso);
        })
          .catch((error) => {
            console.error(error);
            this.openDialog("Atenção", "Error ao exluir o cliente, tente novamente!", DialogType.Erro);
          });

        this.spinner.hide();
      }
    });
  }
}
