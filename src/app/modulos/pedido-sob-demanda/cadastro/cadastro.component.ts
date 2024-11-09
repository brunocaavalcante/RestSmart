import { AfterViewInit, Component, ElementRef, Input, OnDestroy, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { catchError, of, Subject, takeUntil, tap } from 'rxjs';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { ClienteModel } from 'src/app/core/models/cliente.model';
import { PedidoDemandaModel } from 'src/app/core/models/pedido.demanda.model';
import { ProdutoModel } from 'src/app/core/models/produto.model';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { PedidoDemandaService } from 'src/app/core/services/pedido-demanda.service';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { incluirHoraDate, obterData, timeStampToDate } from 'src/app/core/ultils/ultils';

@Component({
  selector: 'app-cadastro',
  templateUrl: './cadastro.component.html',
  styleUrl: './cadastro.component.css'
})
export class CadastroComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  form!: FormGroup;
  clientes: ClienteModel[] = [];
  clientesTypeHead: string[] = [];
  produtos: ProdutoModel[] = [];
  produtosTypeHead: string[] = [];
  listaStatus: string[] = ["Pendente", "Pago"];
  @Input() inputData: any;
  alteracao: boolean = false;
  destroy$ = new Subject<void>();

  constructor(router: Router, store: LocalStore, dialog: MatDialog,
    private readonly fb: FormBuilder,
    private readonly dialogRef: MatDialogRef<CadastroComponent>,
    private readonly produtoService: ProdutoService,
    private readonly clienteService: ClienteService,
    private readonly service: PedidoDemandaService,
    private readonly spinner: NgxSpinnerService
  ) {
    super(router, store, dialog);

    this.validationMessages = {
      nomeCliente: {
        required: 'Campo obrigatório',
      },
      nomeProduto: {
        required: 'Campo obrigatório',
      },
      qtdEntrada: {
        required: 'Campo obrigatório'
      },
      qtdSaida: {
        required: 'Campo obrigatório'
      },
      qtdPerdida: {
        required: 'Campo obrigatório'
      },
      dataCadastro: {
        required: 'Campo obrigatório'
      },
      status: {
        required: 'Campo obrigatório'
      }
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      dataCadastro: [obterData(), [Validators.required]],
      nomeCliente: ['', [Validators.required]],
      nomeProduto: ['', [Validators.required]],
      qtdEntrada: ['0', [Validators.required]],
      qtdSaida: ['0', [Validators.required]],
      qtdPerdida: ['0', [Validators.required]],
      valorCusto: ['0', [Validators.required]],
      valorVenda: ['0', [Validators.required]],
      status: ['', [Validators.required]],
    });

    if (this.inputData) {
      this.form.patchValue({
        dataCadastro: timeStampToDate(this.inputData.dataCadastro),
        nomeCliente: this.inputData.cliente.nome,
        nomeProduto: this.inputData.produto.nome,
        qtdEntrada: this.inputData.qtdEntrada,
        qtdSaida: this.inputData.qtdVenda,
        qtdPerdida: this.inputData.qtdPerdida,
        valorCusto: this.inputData.valorCusto,
        valorVenda: this.inputData.valorVenda,
        status: this.inputData.status
      });

      this.alteracao = true;
    }

    this.spinner.show();
    this.obterProdutos();
    this.obterClientes();
    this.spinner.hide();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);
  }

  obterProdutos() {
    this.store.getData("produtos").pipe(takeUntil(this.destroy$)).subscribe((x: ProdutoModel[]) => {
      if (x) {
        this.produtos = x;
        this.produtosTypeHead = x.map((x) => `${x.nome} - ${this.formataValor(x.valorVenda)}`);
      }
      else {
        this.produtoService.obterTodosProdutos().pipe(takeUntil(this.destroy$)).subscribe(x => {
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

  salvar() {
    if (this.form.invalid) return;

    this.spinner.show();
    const demanda = this.buildDemandaFromForm();
    if (this.alteracao) {
      demanda.id = this.inputData.id;
      demanda.dataCadastro = this.inputData.dataCadastro;

      this.service.updateDemanda(demanda).pipe(
        tap(() => {
          this.openDialog('Operação realizada com sucesso!', "", DialogType.Sucesso)
            .afterClosed().subscribe(() => this.dialogRef.close());
          this.spinner.hide();
        }),
        catchError(error => {
          console.error("Erro ao atualizar demanda:", error);
          this.openDialog('Erro ao atualizar demanda.', "", DialogType.Erro);
          this.spinner.hide();
          return of(null);
        })
      ).pipe(takeUntil(this.destroy$)).subscribe();
    }
    else {
      this.service.createDemanda(demanda).pipe(
        tap(() => {
          this.openDialog('Operação realizada com sucesso!', "", DialogType.Sucesso)
            .afterClosed().subscribe(() => this.dialogRef.close());
          this.spinner.hide();
        }),
        catchError(error => {
          console.error("Erro ao salvar demanda:", error);
          this.openDialog('Erro ao salvar demanda.', "", DialogType.Erro);
          this.spinner.hide();
          return of(null);
        })
      ).pipe(takeUntil(this.destroy$)).subscribe();
    }
  }

  private buildDemandaFromForm(): PedidoDemandaModel {
    const { dataCadastro, status, qtdEntrada, qtdSaida, qtdPerdida, nomeCliente, nomeProduto, valorCusto, valorVenda } = this.form.value;
    const cliente = this.findClienteByName(nomeCliente);
    const produto = this.findProdutoByName(nomeProduto);

    return {
      dataCadastro: incluirHoraDate(dataCadastro),
      qtdEntrada: Number(qtdEntrada),
      qtdVenda: Number(qtdSaida),
      qtdPerdida: Number(qtdPerdida),
      status: status,
      cliente: cliente,
      produto: produto,
      valorCusto: valorCusto,
      valorVenda: valorVenda
    };
  }

  private findClienteByName(nome: string): ClienteModel {
    const clienteNome = nome.split('-')[0].trim();
    return this.clientes.find(x => x.nome.includes(clienteNome))!;
  }

  private findProdutoByName(nome: string): ProdutoModel {
    const produtoNome = nome.split('-')[0].trim();
    return this.produtos.find(x => x.nome.includes(produtoNome))!;
  }
}