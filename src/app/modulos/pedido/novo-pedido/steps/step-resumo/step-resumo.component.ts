import { Component, ElementRef, Input, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogConfirmComponent } from 'src/app/core/components/dialogs/dialog-confirm/dialog-confirm.component';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { EnderecoService } from 'src/app/core/services/endereco.service';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { incluirHoraDate, obterData, timeStampToDate } from 'src/app/core/ultils/ultils';
import { ValidaData } from 'src/app/core/validations/ultils.validation';

@Component({
  selector: 'app-step-resumo',
  templateUrl: './step-resumo.component.html',
  styleUrls: ['./step-resumo.component.css']
})
export class StepResumoComponent extends BaseComponent implements OnInit {
  @Input() pedido: any;
  @Input() exibirBtns = true;
  form!: FormGroup;
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  editar = false;
  listaTipoPagamento: any[] = [];

  constructor(
    route: Router,
    store: LocalStore,
    dialog: MatDialog,
    private service: PedidoService,
    private enderecoService: EnderecoService,
    private fb: FormBuilder
  ) {
    super(route, store, dialog);

    this.validationMessages = {
      observacao: {
        minlength: 'A observação deve ter pelo menos 3 caracteres.',
      },
      dataCadastro: {
        required: 'A data do pedido é obrigatória.',
        dataInvalida: 'A data informada é inválida.',
      },
      tipoPagamento: {
        required: 'O tipo de pagamento é obrigatório.',
      },
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngOnInit(): void {
    this.carregarTipoPagamento();
    this.inicializarFormulario();
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);
  }

  inicializarFormulario() {
    this.form = this.fb.group({
      observacao: ['', [Validators.minLength(3)]],
      tipoPagamento: ['', [Validators.required]],
      dataCadastro: ['', [Validators.required, ValidaData]],
      desconto: [''],
      acrescimo: [''],
      taxaEntrega: ['']
    });

    if (this.pedido && this.pedido.produtos.length > 0) {
      this.editar = true;
      this.form.patchValue({
        observacao: this.pedido.observacao,
        tipoPagamento: this.pedido.tipoPagamento?.id || '',
        desconto: this.pedido.desconto ?? 0,
        acrescimo: this.pedido.acrescimo ?? 0,
        taxaEntrega: this.pedido.taxaEntrega ?? this.pedido.cliente.endereco.taxaEntrega ?? 0,
        dataCadastro: this.retornaData()
      });
    } else {
      this.form.patchValue({ dataCadastro: this.retornaData() });
    }
  }

  private retornaData() {
    return this.pedido?.dataCadastro ? timeStampToDate(this.pedido.dataCadastro) : obterData();
  }

  private carregarTipoPagamento() {
    this.service.obterTiposPagamento().subscribe(tipos => this.listaTipoPagamento = tipos);
  }

  incluirDesconto(event: any) {
    this.pedido.desconto = super.stringToDecimal(event.target.value);
  }

  incluirAcrescimo(event: any) {
    this.pedido.acrescimo = super.stringToDecimal(event.target.value);
  }

  incluirTaxaEntrega(event: any) {
    this.pedido.taxaEntrega = super.stringToDecimal(event.target.value);

    if (!this.pedido.cliente.endereco.taxaEntrega) {
      this.pedido.cliente.endereco.taxaEntrega = this.pedido.taxaEntrega;
      this.enderecoService.atualizarTaxaEntregaEndereco(this.pedido.cliente);
    }
  }

  inicializarTaxaEntrega() {
    this.pedido.taxaEntrega = this.pedido.taxaEntrega ?? this.pedido.cliente.endereco.taxaEntrega ?? 0
    this.form.controls["taxaEntrega"].setValue(this.pedido.taxaEntrega);
  }

  changePagamento(event: any) {
    const tipoSelecionado = this.listaTipoPagamento.find(tipo => tipo.id === event.target.value);

    if (tipoSelecionado?.nome === "Vale Refeição") {
      this.pedido.acrescimo = (this.pedido.acrescimo ?? 0) + 2.00;
    }

    this.form.controls["acrescimo"].setValue(this.pedido.acrescimo);
  }

  calulaTotalPedido() {
    let valorTotal = this.pedido.produtos?.reduce((total: number, item: any) => total + item.valorVenda * item.qtd, 0) || 0;
    valorTotal += (this.pedido.acrescimo ?? 0) - (this.pedido.desconto ?? 0) + (this.pedido.taxaEntrega ?? 0);
    this.pedido.valorTotal = valorTotal;
    return valorTotal;
  }

  cancelar() {
    this.openDialogCancelar();
    this.store.reset('pedido');
  }

  private openDialogCancelar() {
    const title = this.editar
      ? 'Deseja cancelar a edição do pedido?'
      : 'Deseja realmente cancelar o pedido?';

    const data: DialogData = {
      title,
      okButton: 'SIM',
      cancelButton: 'NÃO'
    };

    this.dialog.open(DialogConfirmComponent, { width: '500px', data }).afterClosed().subscribe(result => {
      if (result) {
        this.redirecionarPara('/pedido/');
      }
    });
  }

  salvar() {
    if (this.form.valid) {
      this.pedido = Object.assign({}, this.pedido, this.form.value);
      this.pedido.tipoPagamento = this.listaTipoPagamento.find(x => x.id == this.pedido.tipoPagamento);
      this.pedido.desconto = super.stringToDecimal(this.pedido.desconto) ?? 0;
      this.pedido.acrescimo = super.stringToDecimal(this.pedido.acrescimo) ?? 0;
      this.pedido.taxaEntrega = super.stringToDecimal(this.pedido.taxaEntrega) ?? 0;
      this.pedido.dataCadastro = incluirHoraDate(this.pedido.dataCadastro);
      this.pedido.usuario = this.usuario;

      const request = this.editar
        ? this.service.atualizarPedido(this.pedido)
        : this.service.criarPedido(this.pedido);

      request.then(() => {
        this.openDialog('Atenção', 'Operação realizada com sucesso!', DialogType.Sucesso);
        this.redirecionarPara('/pedido/');
      })
        .catch(() => {
          this.openDialog('Atenção', 'Ocorreu um erro ao processar os dados, tente novamente.', DialogType.Erro);
        });

      this.store.reset('pedido');
    }
  }
}
