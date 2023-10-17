import { AfterViewInit, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { FuncionarioService } from 'src/app/core/services/funcionario.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-novo-pedido',
  templateUrl: './novo-pedido.component.html',
  styleUrls: ['./novo-pedido.component.css']
})
export class NovoPedidoComponent extends BaseComponent implements OnInit, AfterViewInit {
  showFiller = false;
  pedido: any = { produtos: [] = [] };
  listaClientes = [];
  listaFuncionarios = [];

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private clientService: ClienteService, private funcionarioService: FuncionarioService) {
    super(route, store, dialog);
  }

  ngAfterViewInit(): void {

  }

  ngOnInit(): void {
    this.carregarClientes();
    this.carregarFuncionarios();
  }

  carregarClientes() {
    this.store.getData('clientes').subscribe(value => {
      if (value) {
        this.listaClientes = value;
      } else {
        this.clientService.obterTodosClientes().subscribe(x => { this.store.setData('clientes', x); });
      }
    });
  }

  carregarFuncionarios() {
    this.store.getData('funcionarios').subscribe(value => {
      if (value) {
        this.listaFuncionarios = value;
      } else {
        this.funcionarioService.obterTodosFuncionarios().subscribe(x => { this.store.setData('funcionarios', x); });
      }
    });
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

  incrementarQuantidade(item: any) {
    item.qtd++;
  }

  decrementarQuantidade(item: any) {
    if (item.qtd > 1) item.qtd--;

  }
}
