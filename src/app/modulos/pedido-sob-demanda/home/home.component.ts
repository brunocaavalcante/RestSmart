import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, ViewChildren } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { PedidoDemandaModel } from 'src/app/core/models/pedido.demanda.model';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { PedidoDemandaService } from 'src/app/core/services/pedido-demanda.service';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { CadastroComponent } from '../cadastro/cadastro.component';
import { obterData } from 'src/app/core/ultils/ultils';
import { ClienteModel } from 'src/app/core/models/cliente.model';
import { CategoriaProdutoModel, ProdutoModel } from 'src/app/core/models/produto.model';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { NgxSpinnerService } from 'ngx-spinner';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { DialogConfirmComponent } from 'src/app/core/components/dialogs/dialog-confirm/dialog-confirm.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  form!: FormGroup;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  lista: PedidoDemandaModel[] = [];
  pageSize: number = 10;
  pageSizeOptions: number[] = [5, 10, 15];
  pageIndex: number = 0;
  cliente: ClienteModel | undefined;
  clientes: ClienteModel[] = [];
  clientesTypeHead: string[] = [];
  produto!: ProdutoModel | undefined;
  produtos: ProdutoModel[] = [];
  produtosTypeHead: string[] = [];
  destroy$ = new Subject<void>();
  listaCategorias: CategoriaProdutoModel[] = [];
  totalPago: number = 0;
  totalPendente: number = 0;
  totalVenda: number = 0;

  constructor(router: Router, store: LocalStore, dialog: MatDialog,
    private readonly service: PedidoDemandaService,
    private readonly clienteService: ClienteService,
    private readonly produtoService: ProdutoService,
    private readonly fb: FormBuilder,
    private readonly spinner: NgxSpinnerService
  ) {
    super(router, store, dialog);

    this.validationMessages = {
      nomeCliente: {
        required: 'Campo obrigatório',
      },
      dataInicio: {
        required: 'Campo obrigatório',
      },
      dataFim: {
        required: 'Campo obrigatório'
      },
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      dataInicio: [obterData(), [Validators.required]],
      dataFim: [obterData(), [Validators.required]],
      nomeCliente: ['', [Validators.required]],
      nomeProduto: [''],
      categoria: [''],
      status: ['']
    });

    this.obterClientes();
    this.obterProdutos();
    this.obterCategoriaProduto();
  }

  ngAfterViewInit(): void {
    this.paginator._intl.firstPageLabel = 'Primeira página';
    this.paginator._intl.lastPageLabel = 'Última página';
    this.paginator._intl.nextPageLabel = 'Próxima página';
    this.paginator._intl.previousPageLabel = 'Página anterior';
    this.paginator._intl.itemsPerPageLabel = 'Itens por página';
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);
  }

  obterCategoriaProduto() {
    this.produtoService.obterCategorias()
      .pipe(takeUntil(this.destroy$))
      .subscribe(response => {
        this.listaCategorias = response;
      });
  }

  obterProdutos() {
    this.store.getData("produtos").pipe(takeUntil(this.destroy$)).subscribe((x: ProdutoModel[]) => {
      if (x) {
        this.produtos = x;
        this.produtosTypeHead = x.map((x) => `${x.nome} - ${this.formataValor(x.valorVenda)}`);
      }
      else {
        this.produtoService.obterTodosProdutos()
          .pipe(takeUntil(this.destroy$))
          .subscribe(x => {
            this.store.setData('produtos', x);
          });
      }
    });
  }

  obterClientes() {
    this.store.getData("clientes").pipe(takeUntil(this.destroy$)).subscribe((x: ClienteModel[]) => {
      if (x) {
        this.clientes = x;
        this.clientesTypeHead = x.map((x) => `${x.nome} - ${x.telefone}`);
      }
      else {
        this.clienteService.obterTodosClientes().pipe(takeUntil(this.destroy$)).subscribe(x => {
          this.store.setData('clientes', x);
        });
      }
    });
  }

  pesquisar() {
    this.form.markAllAsTouched();
    this.validarFormulario(this.form);

    if (this.form.valid) {
      this.spinner.show();
      let nomeCliente = this.form.value.nomeCliente.split('-')[0];
      this.cliente = this.clientes.find(x => nomeCliente.includes(x.nome));

      if (!this.cliente) {
        this.openDialog("Cliente não encontrado", "", DialogType.Aviso);
        this.spinner.hide();
        return;
      }

      this.service.obterDemandaPorCliente(new Date(this.form.value.dataInicio.replace('-', ',')),
        new Date(this.form.value.dataFim.replace('-', ',')), this.cliente?.id ?? "")
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (x: PedidoDemandaModel[]) => {

            this.lista = this.aplicarFiltros(x);
            this.lista = this.lista.sort((a: PedidoDemandaModel, b: PedidoDemandaModel) => a.dataCadastro - b.dataCadastro);
            this.calculaTotais(this.lista);
            this.spinner.hide();
          },
          error: () => { this.spinner.hide(); }
        });
    }
  }

  aplicarFiltros(lista: PedidoDemandaModel[]): PedidoDemandaModel[] {
    if (this.form.value.nomeProduto) {
      let nomeProduto = this.form.value.nomeProduto.split('-')[0].toLowerCase();
      lista = lista.filter(x => nomeProduto.includes(x.produto.nome.toLowerCase()));
    }

    if (this.form.value.categoria) {
      let categoria = this.form.value.categoria;
      lista = lista.filter(x => x.produto.categoriaProduto.nome == categoria);
    }

    if (this.form.value.status) {
      let status = this.form.value.status;
      lista = lista.filter(x => x.status == status);
    }

    return lista;
  }

  calculaTotais(lista: PedidoDemandaModel[]) {
    lista.forEach(x => {
      if (x.status == "Pago")
        this.totalPago += (x.qtdVenda * x.valorVenda);

      if (x.status == "Pendente")
        this.totalPendente += (x.qtdVenda * x.valorVenda);

      this.totalVenda += (x.qtdVenda * x.valorVenda);
    });
  }

  editar(item: PedidoDemandaModel) {
    const componentType = CadastroComponent;
    const inputData = item;
    this.openCustomDialog({ componentType, inputData }, '700px');
  }

  onPageChange(event: any): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
  }

  openDialogCadastro() {
    const componentType = CadastroComponent;
    const inputData = undefined;
    this.openCustomDialog({ componentType, inputData }, '700px');
  }

  excluir(item: PedidoDemandaModel): void {

    const data: DialogData = {
      title: 'Deseja excluir o registro? A exclusão sera permanente.',
      okButton: 'EXCLUIR',
      cancelButton: 'CANCELAR',
    };

    const dialogRef = this.dialog.open(DialogConfirmComponent, { width: '500px', data: data });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.service.deleteDemanda(item.id ?? "").then(() => {
          this.openDialog("Operação efetuada com sucesso!", "", DialogType.Sucesso);
        })
          .catch((error) => {
            console.error(error);
            this.openDialog("Atenção", "Error ao exluir, tente novamente!", DialogType.Erro);
          });
      }
    });
  }
}