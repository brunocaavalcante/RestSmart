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
import { FormBuilder, FormControlName } from '@angular/forms';
import { PedidoModel } from 'src/app/core/models/pedido.model';
import { obterData } from 'src/app/core/ultils/ultils';
import { PrintService } from 'src/app/core/services/print.service';

@Component({
  selector: 'app-lista-pedidos',
  templateUrl: './lista-pedidos.component.html',
  styleUrls: ['./lista-pedidos.component.css']
})
export class ListaPedidosComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];

  pedido!: PedidoModel;
  pageSize: number = 10;
  pageSizeOptions: number[] = [5, 10, 15];
  pageIndex: number = 0;
  lista: any[] = [];
  listaAux: any[] = [];
  listaClientesBar: string[] = [];
  listaClientes: any[] = [];
  listaTipoPagamento: any[] = [];
  listaStatus: any[] = ["Novo", "Pendente", "Pago", "Cancelado"];
  itens: any[] = [];
  dtInicio!: string;
  dtFim!: string;
  status: string = "";
  tipoPagamento: string = "";
  nome: string = "";
  inputData: any;
  totalDebito: string = '';
  totalCredito: string = '';
  totalDinheiro: string = '';
  totalPix: string = '';
  totalFiado: string = '';
  totalGeral: string = '';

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
    setTimeout(() => {
      this.dtInicio = obterData();
      this.dtFim = obterData();
      this.carregarPedidos();
      this.carregarTipoPagamento();
      this.spinner.hide();
    });
  }

  ngAfterViewInit(): void {
    this.paginator._intl.firstPageLabel = 'Primeira página';
    this.paginator._intl.lastPageLabel = 'Última página';
    this.paginator._intl.nextPageLabel = 'Próxima página';
    this.paginator._intl.previousPageLabel = 'Página anterior';
    this.paginator._intl.itemsPerPageLabel = 'Itens por página';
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
      .subscribe(x => {
        this.listaAux = x;
        this.filtraPesquisa();
        this.playNotificationSound();
        this.calculaTotais();
      });
  }

  playNotificationSound(): void {
    const firstItem = this.listaAux[0];
    if (firstItem && firstItem.status == 'Novo' && !this.service.soundPlayedForOrder[firstItem.id]) {
      const audio = new Audio();
      audio.src = 'assets/sounds/notification.mp3';
      audio.load();
      audio.play();
      this.detalhes(firstItem);
      this.service.soundPlayedForOrder[firstItem.id] = true;
    }
  }

  carregarTipoPagamento() {
    this.service.obterTiposPagamento().subscribe(x => { this.listaTipoPagamento = x; });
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

  aplicarMascaraTelefone(numero: string): string {
    if (numero.length === 11) {
      return `(${numero.slice(0, 2)}) ${numero.slice(2, 7)}-${numero.slice(7)}`;
    }
    return numero;
  }

  imprimir(pedido: any) {
    this.inputData = pedido;
    pedido.trocoPara = pedido.trocoPara == '' ? 0 : pedido.trocoPara;

    if (pedido.status == 'Novo') {
      this.service.atualizarStatusPedido(pedido.id, 'Pendente');
    }
    setTimeout(() => {
      this.service.atualizarImpressoPedido(pedido.id, true);
      this.print.imprimir(pedido).subscribe(x => { console.log(x); });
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
      this.lista = this.lista.filter(x => x.cliente.nome.toUpperCase().includes(this.nome.toUpperCase()));
    }

    if (this.tipoPagamento) {
      this.lista = this.lista.filter(x => x.tipoPagamento.nome == this.tipoPagamento);
    }
    this.paginator.firstPage();
  }

  alterarStatus(item: any, event: any) {
    if (item && event.target.value) {
      item.status = event.target.value;
      this.service.atualizarStatusPedido(item.id, item.status).then()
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

  calculaTotais() {
    let totalDebito = 0;
    let totalCredito = 0;
    let totalDinheiro = 0;
    let totalPix = 0;
    let totalFiado = 0;
    let totalGeral = 0;

    this.lista.forEach(x => {
      if (x.valorTotal > 0) {
        totalGeral += x.valorTotal;

        switch (x.tipoPagamento.nome) {
          case 'Cartão de Debito': totalDebito += x.valorTotal; break;
          case 'Cartão de Crédito': totalCredito += x.valorTotal; break;
          case 'Dinheiro': totalDinheiro += x.valorTotal; break;
          case 'Pix': totalPix += x.valorTotal; break;
          case 'Fiado': totalFiado += x.valorTotal; break;
        }
      }
    });

    this.totalDebito = this.formataValor(totalDebito);
    this.totalCredito = this.formataValor(totalCredito);
    this.totalDinheiro = this.formataValor(totalDinheiro);
    this.totalPix = this.formataValor(totalPix);
    this.totalFiado = this.formataValor(totalFiado);
    this.totalGeral = this.formataValor(totalGeral);
  }
}
