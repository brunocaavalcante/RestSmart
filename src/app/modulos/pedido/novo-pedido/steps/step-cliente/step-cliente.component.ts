import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogConfirmComponent } from 'src/app/core/components/dialogs/dialog-confirm/dialog-confirm.component';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { cepValidator } from 'src/app/core/validations/ultils.validation';
import { NovoClienteComponent } from 'src/app/modulos/cliente/novo-cliente/novo-cliente.component';

@Component({
  selector: 'app-step-cliente',
  templateUrl: './step-cliente.component.html',
  styleUrls: ['./step-cliente.component.css']
})
export class StepClienteComponent extends BaseComponent implements OnInit {

  @Input()
  pedido: any;
  clienteForm!: FormGroup;
  isEditing = false;
  listaClientes: any[] = [];
  clientesFiltrados: any[] = [];
  pedidosPendentesCliente: any[] = [];

  constructor(route: Router, dialog: MatDialog, store: LocalStore,
    private service: PedidoService, private clientService: ClienteService,
    private fb: FormBuilder
  ) {
    super(route, store, dialog);

    this.clienteForm = this.fb.group({
      nome: [{ value: '', disabled: true }, Validators.required],
      telefone: [{ value: '', disabled: true }, Validators.required],
      endereco: this.fb.group({
        logradouro: [{ value: '', disabled: true }, []],
        numero: [{ value: '', disabled: true }, []],
        complemento: [{ value: '', disabled: true }],
        bairro: [{ value: '', disabled: true }, []],
        cep: [{ value: '', disabled: true }, [cepValidator]],
        cidade: [{ value: '', disabled: true }, []],
        estado: [{ value: '', disabled: true }, []]
      })
    });
  }

  ngOnInit(): void {
    this.carregarClientes();

    if (this.pedido?.cliente) {
      this.clienteForm.patchValue(this.pedido.cliente);
    }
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

  novoCliente() {
    const componentType = NovoClienteComponent;
    const inputData = true;
    this.openCustomDialog({ componentType, inputData }, "800px");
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
      this.listaClientes.filter(c => c.selecionado === true && c.id !== cliente.id).forEach(c => c.selecionado = false);
      this.service.obterPedidosPendentesPorCliente(this.pedido.cliente.id).subscribe(x => this.pedidosPendentesCliente = x);

      this.clienteForm.patchValue(this.pedido.cliente);
    } else {
      this.pedido.cliente = null;
      this.pedidosPendentesCliente = [];
      cliente.selecionado = false;

      this.clienteForm.reset();
      this.clienteForm.disable();
    }
  }

  abrirGoogleMaps(nomeRua: string, numero: string) {
    const nomeRuaFormatado = nomeRua.replace(/\s+/g, '+');
    const endereco = `${nomeRuaFormatado} ${numero}`;
    const url = `https://www.google.com/maps/search/?api=1&query=${endereco}`;
    window.open(url, '_blank');
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      const cliente = this.clienteForm.value;
      this.pedido.cliente = { ...this.pedido.cliente, ...cliente };
    }
    if (this.isEditing) {
      this.clienteForm.enable();
    } else {
      this.clienteForm.disable();
    }
  }

  openDialogConfirmarSalvar(): void {

    const data: DialogData = {
      title: 'Deseja salvar os dados? As alterações serão salvas permanentemente',
      okButton: 'SALVAR',
      cancelButton: 'CANCELAR',
    };

    const dialogRef = this.dialog.open(DialogConfirmComponent, { width: '500px', data: data });

    dialogRef.afterClosed().subscribe(result => {
      if (result) { this.salvar(); }
    });
  }

  salvar() {
    if (this.clienteForm.valid) {
      const cliente = this.clienteForm.value;
      this.pedido.cliente = { ...this.pedido.cliente, ...cliente };

      this.clientService.atualizarCliente(this.pedido.cliente).then(() => {
        this.openDialog("Atenção", "Cliente atualizado com sucesso!", DialogType.Sucesso);
        this.isEditing = false;
        this.clienteForm.disable();
      }).catch(error => {
        console.error('Erro ao atualizar cliente:', error);
        this.openDialog("Erro", "Não foi possível atualizar o cliente. Tente novamente mais tarde.", DialogType.Erro);
      });
    }
  }
}