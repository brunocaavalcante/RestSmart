import { AfterViewInit, Component, ElementRef, OnInit, ViewChild, ViewChildren } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogConfirmComponent } from 'src/app/core/components/dialogs/dialog-confirm/dialog-confirm.component';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { DetalhePedidoComponent } from '../detalhe-pedido/detalhe-pedido.component';
import { NgxSpinnerService } from 'ngx-spinner';
import { FuncionarioService } from 'src/app/core/services/funcionario.service';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { PedidoModel } from 'src/app/core/models/pedido.model';
import { obterData, incluirHoraDate } from 'src/app/core/ultils/ultils';
import { PrintService } from 'src/app/core/services/print.service';

@Component({
  selector: 'app-lista-pedidos',
  templateUrl: './lista-pedidos.component.html',
  styleUrls: ['./lista-pedidos.component.css']
})
export class ListaPedidosComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  @ViewChild('pedidoPrint', { static: false }) pedidoPrint!: ElementRef;

  form!: FormGroup;
  pedido!: PedidoModel;
  pageSize: number = 10;
  pageSizeOptions: number[] = [5, 10, 15];
  pageIndex: number = 0;
  lista: any[] = [];
  listaAux: any[] = [];
  listaClientesBar: string[] = [];
  listaClientes: any[] = [];
  listaEntregadores: any[] = [];
  listaTipoPagamento: any[] = [];
  listaStatus: any[] = ["Pendente", "Pago", "Cancelado"];
  itens: any[] = [];
  dtInicio!: string;
  dtFim!: string;
  status: string = "";
  tipoPagamento: string = "";
  nome: string = "";
  inputData: any;

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private spinner: NgxSpinnerService, private service: PedidoService, private clienteService: ClienteService, private funcionarioService: FuncionarioService, private fb: FormBuilder, private print: PrintService) {
    super(route, store, dialog);

    this.validationMessages = {
      cliente: {
        required: 'Campo Obrigatório'
      },
      observacao: {
        required: 'Campo Obrigatório'
      },
      valorTotal: {
        required: 'Campo obrigatório',
      },
      tipoPagamento: {
        required: 'Campo obrigatório!',
      },
      status: {
        required: 'Campo obrigatório!',
      }
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngOnInit(): void {
    this.spinner.show();
    this.carregarClientes();
    this.form = this.fb.group({
      observacao: ['', [Validators.required]],
      cliente: ['', [Validators.required]],
      valorTotal: ['', [Validators.required]],
      tipoPagamento: ['', [Validators.required]],
      status: ['', [Validators.required]]
    });
    setTimeout(() => {
      this.dtInicio = obterData();
      this.dtFim = obterData();
      this.carregarPedidos();
      this.carregarTipoPagamento();
      this.carregarFuncionarios();
      this.spinner.hide();
    });
  }

  ngAfterViewInit(): void {
    this.paginator._intl.firstPageLabel = 'Primeira página';
    this.paginator._intl.lastPageLabel = 'Última página';
    this.paginator._intl.nextPageLabel = 'Próxima página';
    this.paginator._intl.previousPageLabel = 'Página anterior';
    this.paginator._intl.itemsPerPageLabel = 'Itens por página';
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);
  }

  onPageChange(event: any): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
  }

  carregarClientes() {
    this.store.getData('clientes').subscribe(value => {
      if (value) {
        this.listaClientes = value;
        this.listaClientesBar = value.map((x: { nome: any; }) => x.nome);
      } else {
        this.clienteService.obterTodosClientes().subscribe(x => { this.store.setData('clientes', x); });
      }
    });
  }

  carregarPedidos() {
    this.service.obterPedidosPorData(new Date(this.dtInicio.replace("-", ",")), new Date(this.dtFim.replace("-", ",")))
      .subscribe(x => { this.listaAux = x; this.filtraPesquisa(); });
  }

  carregarTipoPagamento() {
    this.service.obterTiposPagamento().subscribe(x => { this.listaTipoPagamento = x; });
  }

  carregarFuncionarios() {
    this.store.getData('funcionarios').subscribe((value: any) => {
      if (value) {
        this.listaEntregadores = value.filter((x: any) => x.cargo.nome == 'Entregador');
      } else {
        this.funcionarioService.obterTodosFuncionarios().subscribe(x => { this.store.setData('funcionarios', x); });
      }
    });
  }

  detalhes(item: any) {
    if (item) {
      const componentType = DetalhePedidoComponent;
      const inputData = item;
      this.openCustomDialog({ componentType, inputData });
    }
  }

  editar(item: any) {
    if (item) {
      this.store.setData('pedido', item);
      this.redirecionarPara('pedido/cadastro');
    }
  }

  excluir(item: any) {
    if (item) this.openDialogConfirmarExclusao(item);
  }

  novoPedidoResumido() {
    if (this.form.valid) {
      var model = Object.assign({}, this.pedido, this.form.value);
      this.pedido = Object.assign({}, this.pedido);
      this.pedido.tipoPagamento = this.listaTipoPagamento.find(x => x.id == model.tipoPagamento);
      this.pedido.cliente = this.listaClientes.find(x => x.nome == model.cliente);
      this.pedido.valorTotal = super.stringToDecimal(model.valorTotal) ?? 0;
      this.pedido.desconto = 0;
      this.pedido.acrescimo = 0;
      this.pedido.status = model.status;
      this.pedido.dataCadastro = incluirHoraDate(obterData());
      this.pedido.usuario = this.usuario!;
      this.pedido.observacao = model.observacao;
      this.pedido.produtos = [];

      this.service.criarPedido(this.pedido)
        .then(x => {
          this.openDialog('Atenção', "Operação realizada com sucesso!", DialogType.Sucesso);
          this.form.patchValue({
            observacao: "",
            cliente: "",
            valorTotal: "",
            tipoPagamento: "",
            status: ""
          });
        })
        .catch(erro => this.openDialog('Atenção', "Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
    }
  }
  aplicarMascaraTelefone(numero: string): string {
    if (numero.length === 11) {
      return `(${numero.slice(0, 2)}) ${numero.slice(2, 7)}-${numero.slice(7)}`;
    }
    return numero;
  }

  imprimir(pedido: any) {
    this.inputData = pedido;
    setTimeout(() => {
      const contentToPrint = this.pedidoPrint.nativeElement.innerHTML;
      this.print.setContent(contentToPrint);
      this.print.print();
      this.inputData = null;
    }, 1000);
  }

  pesquisaCliente(nome: any) {
    this.nome = nome;
    this.filtraPesquisa();
  }

  pesquisaTipoPagamento(event: any) {
    this.tipoPagamento = event.target.value;
    this.filtraPesquisa();
  }

  pesquisaStatus(event: any) {
    this.status = event.target.value;
    this.filtraPesquisa();
  }

  filtraPesquisa() {
    this.lista = this.listaAux;

    if (this.status) {
      this.lista = this.lista.filter(x => x.status == this.status);
    }

    if (this.nome) {
      this.lista = this.lista.filter(x => x.cliente.nome == this.nome);
    }

    if (this.tipoPagamento) {
      this.lista = this.lista.filter(x => x.tipoPagamento.nome == this.tipoPagamento);
    }
    this.paginator.firstPage();
  }

  alterarStatus(item: any, event: any) {
    if (item && event.target.value) {
      item.status = event.target.value;
      this.service.atualizarPedido(item).then()
        .catch(error => this.openDialog('Atenção', 'Erro ao processar dados tente novamente!', DialogType.Erro));
    }
  }

  alterarEntregador(item: any, event: any) {
    if (item && event.target.value) {
      item.entregador = this.listaEntregadores.find(x => x.id == event.target.value);
      this.service.atualizarPedido(item).then()
        .catch(error => this.openDialog('Atenção', 'Erro ao processar dados tente novamente!', DialogType.Erro));
    }
  }

  openDialogConfirmarExclusao(item: any): void {

    const data: DialogData = {
      title: 'Deseja excluir o pedido? A exclusão sera permanente.',
      okButton: 'EXCLUIR',
      cancelButton: 'CANCELAR',
    };

    const dialogRef = this.dialog.open(DialogConfirmComponent, { width: '500px', data: data });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.service.excluirPedido(item).then(() => {
          this.openDialog("Operação efetuada com sucesso!", "", DialogType.Sucesso);
        })
          .catch((error) => {
            console.error(error);
            this.openDialog("Atenção", "Error ao exluir, tente novamente!", DialogType.Erro);
          });
      }
    });
  }

  calculaTotais(tipo: string) {
    var valor = 0;
    this.lista.forEach(x => {
      if (x.tipoPagamento.nome == tipo) {
        valor += x.valorTotal;
      }

      if (tipo == 'Total') valor += x.valorTotal;
    });
    return this.formataValor(valor);
  }
}
