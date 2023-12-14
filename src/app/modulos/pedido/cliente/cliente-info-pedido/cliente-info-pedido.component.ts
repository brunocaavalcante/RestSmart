import { AfterViewInit, Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { telefoneValidator } from 'src/app/core/validations/ultils.validation';

@Component({
  selector: 'app-cliente-info-pedido',
  templateUrl: './cliente-info-pedido.component.html',
  styleUrls: ['./cliente-info-pedido.component.css']
})
export class ClienteInfoPedidoComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  form!: FormGroup;
  pedido!: any;
  tipoPagamentos: any[] = [];

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private fb: FormBuilder, private pedidoService: PedidoService, private clienteService: ClienteService) {
    super(route, store, dialog);

    this.validationMessages = {
      nome: {
        required: 'Campo obrigatório',
      },
      rua: {
        required: 'Campo obrigatório',
      },
      tipoPagamento: {
        required: 'Campo obrigatório',
      },
      telefone: {
        required: 'Campo obrigatório',
        telefoneInvalido: 'Telefone inválido',
      }
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      nome: ['', [Validators.required]],
      telefone: ['', [Validators.required, telefoneValidator]],
      rua: ['', [Validators.required]],
      observacao: [''],
      tipoPagamento: ['', [Validators.required]]
    });

    this.obterPedido();
    this.obterTipoPagamento();
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);
  }

  obterPedido() {
    this.store.getData('pedido-cliente').subscribe(x => {
      if (x) {
        this.form.patchValue({
          nome: x.cliente?.nome ?? "",
          observacao: x.observacao ?? "",
          telefone: x.cliente?.telefone ?? "",
          rua: x.cliente?.endereco?.logradouro ?? "",
          tipoPagamento: x.tipoPagamento?.id ?? "",
        });
        this.pedido = x;
      }
      else {
        this.redirecionarPara('/pedido/novo');
      }
    });
  }

  obterTipoPagamento() {
    this.pedidoService.obterTiposPagamento().subscribe(x => {
      this.tipoPagamentos = x.filter((x: any) => x.nome != 'Fiado');
    });
  }

  proximo() {
    if (this.form.valid) {
      var item = this.form.value;
      this.pedido.tipoPagamento = this.tipoPagamentos.find(x => x.id == item.tipoPagamento);
      this.pedido.observacao = item.observacao;

      this.clienteService.obterClientePorTelefone(item.telefone).subscribe(x => {
        if (x && x.length > 0) {
          this.pedido.cliente = x[0];
          this.pedido.cliente.nome = item.nome;
          this.pedido.cliente.endereco.logradouro = item.rua;
          this.store.setData('pedido-cliente', this.pedido);
          this.redirecionarPara('/pedido/resumo');
        } else {
          this.pedido.cliente = {
            nome: item.nome,
            telefone: item.telefone,
            endereco: {
              logradouro: item.rua
            }
          }
          this.clienteService.criarCliente(this.pedido.cliente).then(x => {
            this.store.setData('pedido-cliente', this.pedido);
            this.redirecionarPara('/pedido/resumo');
          });
        }
      });
    }
  }
}
