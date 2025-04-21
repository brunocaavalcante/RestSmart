import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { cepValidator } from 'src/app/core/validations/ultils.validation';
import { PesquisaClienteDialogComponent } from '../../dialog/pesquisa-cliente-dialog/pesquisa-cliente-dialog.component';
import { PedidoModel } from 'src/app/core/models/pedido.model';
import { UsuarioModel } from 'src/app/core/models/usuario.model';

@Component({
  selector: 'app-step-cliente',
  templateUrl: './step-cliente.component.html',
  styleUrls: ['./step-cliente.component.css']
})
export class StepClienteComponent extends BaseComponent implements OnInit {

  @Input()
  pedido: PedidoModel | null = null;
  clienteForm!: FormGroup;
  isEditing = false;
  listaClientes: any[] = [];
  clientesFiltrados: any[] = [];
  pedidosPendentesCliente: any[] = [];

  constructor(
    route: Router,
    dialog: MatDialog,
    store: LocalStore,
    private service: PedidoService,
    private fb: FormBuilder
  ) {
    super(route, store, dialog);
    this.initForm();
  }

  private initForm() {
    this.clienteForm = this.fb.group({
      nome: ['', Validators.required],
      telefone: ['', Validators.required],
      endereco: this.fb.group({
        logradouro: ['', []],
        numero: ['', []],
        complemento: [''],
        bairro: ['', []],
        cep: ['', [cepValidator]],
        cidade: ['', []],
        estado: ['', []]
      })
    });
  }

  ngOnInit(): void {
    if (this.pedido?.cliente) {
      this.clienteForm.patchValue(this.pedido.cliente);
    }

    this.clienteForm.valueChanges.subscribe(formValue => {
      if (this.clienteForm.valid && this.pedido) {
        this.pedido.cliente = {
          ...this.pedido.cliente,
          ...formValue
        };
      }
    });
  }

  abrirPesquisaClientes() {
    const dialogRef = this.dialog.open(PesquisaClienteDialogComponent, {
      width: '80%',
      maxWidth: '800px',
      data: { listaClientes: this.listaClientes }
    });

    dialogRef.afterClosed().subscribe(cliente => {
      if (cliente) {
        this.pedido!.cliente = cliente;
        this.clienteForm.patchValue(cliente);
        this.carregarPedidosPendentes(cliente.id);
      }
      else {
        this.limparCliente();
      }
    });
  }

  limparCliente() {
    this.pedido!.cliente = {
      id: '',
      nome: '',
      telefone: '',
      endereco: {
        logradouro: '',
        numero: '',
        complemento: '',
        bairro: '',
        cep: '',
        cidade: '',
        estado: ''
      }
    } as UsuarioModel;
    this.clienteForm.reset();
    this.pedidosPendentesCliente = [];
  }

  private carregarPedidosPendentes(clienteId: string) {
    this.service.obterPedidosPendentesPorCliente(clienteId)
      .subscribe(pedidos => this.pedidosPendentesCliente = pedidos);
  }
}