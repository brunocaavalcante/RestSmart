import { AfterViewInit, Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogConfirmComponent } from 'src/app/core/components/dialogs/dialog-confirm/dialog-confirm.component';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { StatusPedidoModel } from 'src/app/core/models/pedido.model';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { FuncionarioService } from 'src/app/core/services/funcionario.service';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { obterData, incluirHoraDate, timeStampToDate } from 'src/app/core/ultils/ultils';
import { NovoClienteComponent } from '../../cliente/novo-cliente/novo-cliente.component';
import { ValidaData } from 'src/app/core/validations/ultils.validation';

@Component({
  selector: 'app-novo-pedido',
  templateUrl: './novo-pedido.component.html',
  styleUrls: ['./novo-pedido.component.css']
})
export class NovoPedidoComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  showFiller = false;
  editar: boolean = false;
  form!: FormGroup;
  pedido: any = { produtos: [] = [] };
  listaClientes: any[] = [];
  clientesFiltrados: any[] = [];
  listaEntregadores: any[] = [];
  listaEntregadoresBar: any[] = [];
  listaTipoPagamento: any[] = [];
  pedidosPendentesCliente: any[] = [];

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private clientService: ClienteService, private funcionarioService: FuncionarioService,
    private service: PedidoService, private fb: FormBuilder) {
    super(route, store, dialog);

    this.validationMessages = {
      observacao: {
        minlength: 'O nome ser maior que 3 caracteres'
      },
      dataCadastro: {
        required: 'Informe a data do Pedido',
        dataInvalida: 'Data no formato inválido.'
      },
      tipoPagamento: {
        required: 'Campo obrigatório!',
      },
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);
  }

  ngOnInit(): void {
    this.carregarClientes();
    this.carregarFuncionarios();
    this.carregarTipoPagamento();

    this.form = this.fb.group({
      observacao: ['', [Validators.minLength(3)]],
      tipoPagamento: ['', [Validators.required]],
      dataCadastro: ['', [Validators.required, ValidaData]],
      desconto: [''],
      acrescimo: ['']
    });

    this.store.getData('pedido').subscribe(x => {
      if (x) {
        this.pedido = x;
        this.showFiller = true;
        this.editar = true;
        this.form.patchValue({
          observacao: x.observacao,
          tipoPagamento: x.tipoPagamento.id,
          desconto: x.desconto ?? 0,
          acrescimo: x.acrescimo ?? 0,
          dataCadastro: timeStampToDate(x.dataCadastro)
        });
      } else {
        this.form.patchValue({
          dataCadastro: obterData()
        });
      }
    });
  }

  carregarClientes() {
    this.store.getData('clientes').subscribe(value => {
      if (value) {
        this.listaClientes = value.sort((a: any, b: any) => a.nome.localeCompare(b.nome));
      } else {
        this.clientService.obterTodosClientes().subscribe(x => {
          this.store.setData('clientes', x);
          this.listaClientes = x.sort((a, b) => a.nome.localeCompare(b.nome));
        });
      }
    });
  }
  carregarFuncionarios() {
    this.store.getData('funcionarios').subscribe((value: any) => {
      if (value) {
        this.listaEntregadores = value.filter((x: any) => x.cargo.nome == 'Entregador');
        this.listaEntregadoresBar = this.listaEntregadores.map((x: { nome: any; }) => x.nome);
      } else {
        this.funcionarioService.obterTodosFuncionarios().subscribe(x => { this.store.setData('funcionarios', x); });
      }
    });
  }

  carregarTipoPagamento() {
    this.service.obterTiposPagamento().subscribe(x => this.listaTipoPagamento = x);
  }

  calulaTotalPedido() {
    this.pedido.valorTotal = 0;

    if (this.pedido.produtos) {
      this.pedido.produtos.forEach((item: any) => {
        this.pedido.valorTotal += item.valorVenda * item.qtd;
      });
    }

    this.pedido.valorTotal = this.pedido.valorTotal - (this.pedido.desconto ?? 0);
    this.pedido.valorTotal = this.pedido.valorTotal + (this.pedido.acrescimo ?? 0);
    return this.pedido.valorTotal;
  }

  adicionarEntregador(nome: any) {
    if (nome) {
      this.pedido.entregador = this.listaEntregadores.find(x => x.nome == nome);
    }
  }

  novoCliente() {
    const componentType = NovoClienteComponent;
    const inputData = true;
    this.openCustomDialog({ componentType, inputData }, "800px");
  }

  abrirGoogleMaps(nomeRua: string, numero: string) {
    const nomeRuaFormatado = nomeRua.replace(/\s+/g, '+');
    const endereco = `${nomeRuaFormatado} ${numero}`;

    // Crie a URL do Google Maps com o endereço
    const url = `https://www.google.com/maps/search/?api=1&query=${endereco}`;

    // Abra uma nova aba ou janela com o Google Maps
    window.open(url, '_blank');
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

  removerItemPedido(index: any) {
    this.pedido.produtos.splice(index, 1);
  }

  removerEntregador() {
    this.pedido.entregador = null;
  }

  incluirDesconto(event: any) {
    this.pedido.desconto = super.stringToDecimal(event.target.value);
  }

  incluirAcrescimo(event: any) {
    this.pedido.acrescimo = super.stringToDecimal(event.target.value);
  }

  incrementarQuantidade(item: any) {
    item.qtd++;
  }

  decrementarQuantidade(item: any) {
    if (item.qtd > 1) item.qtd--;
  }

  filtrarClientes(event: any) {
    const query = event.toLowerCase();
    this.clientesFiltrados = this.listaClientes.filter((cliente: any) =>
      cliente.nome.toLowerCase().includes(query) || cliente.telefone.includes(query)
    );
  }

  selecionarCliente(cliente: any) {
    if (cliente.selecionado) {
      this.pedido.cliente = cliente;
      cliente.selecionado = true;
      this.listaClientes.filter(c => c.selecionado == true && c.id != cliente.id).forEach(c => c.selecionado = false);
      this.service.obterPedidosPendentesPorCliente(this.pedido.cliente.id).subscribe(x => this.pedidosPendentesCliente = x);
    } else {
      this.pedido.cliente = null;
      this.pedidosPendentesCliente = [];
      cliente.selecionado = false;
    }
  }

  salvar() {
    if (this.form.valid) {
      this.pedido = Object.assign({}, this.pedido, this.form.value);
      this.pedido.tipoPagamento = this.listaTipoPagamento.find(x => x.id == this.pedido.tipoPagamento);
      this.pedido.desconto = super.stringToDecimal(this.pedido.desconto) ?? 0;
      this.pedido.acrescimo = super.stringToDecimal(this.pedido.acrescimo) ?? 0;
      this.pedido.dataCadastro = incluirHoraDate(this.pedido.dataCadastro);
      this.pedido.usuario = this.usuario;

      if (this.editar == false) {
        this.pedido.status = StatusPedidoModel.pendente;

        this.service.criarPedido(this.pedido)
          .then(x => {
            this.openDialog('Atenção', "Operação realizada com sucesso!", DialogType.Sucesso);
            this.redirecionarPara('/pedido/');
          })
          .catch(erro => this.openDialog('Atenção', "Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
      }
      else {
        this.service.atualizarPedido(this.pedido)
          .then(x => {
            this.openDialog('Atenção', "Operação realizada com sucesso!", DialogType.Sucesso);
            this.redirecionarPara('/pedido/');
          })
          .catch(erro => this.openDialog('Atenção', "Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
      }

      this.store.reset('pedido');
    }
  }

  cancelar() {
    this.openDialogCancelar();
    this.store.reset('pedido');
  }

  protected openDialogCancelar(): void {
    var title = this.editar ? "Deseja cancelar a edição do pedido?" : "Deseja realmente cancelar o pedido?";

    const data: DialogData = {
      title: title,
      okButton: 'SIM',
      cancelButton: 'NÃO',
    };
    const dialogRef = this.dialog.open(DialogConfirmComponent, { width: '500px', data: data });

    dialogRef.afterClosed().subscribe(result => {
      if (result) { this.redirecionarPara('/pedido/'); }
    });
  }
}
