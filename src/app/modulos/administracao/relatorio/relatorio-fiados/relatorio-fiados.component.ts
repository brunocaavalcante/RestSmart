import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { BaseComponent } from 'src/app/core/components/base.component';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { PedidosPendentesClienteComponent } from 'src/app/modulos/pedido/pedidos-pendentes-cliente/pedidos-pendentes-cliente.component';

@Component({
  selector: 'app-relatorio-fiados',
  templateUrl: './relatorio-fiados.component.html',
  styleUrls: ['./relatorio-fiados.component.css']
})
export class RelatorioFiadosComponent extends BaseComponent implements OnInit {
  clientes: any[] = [];
  itensCard1: any[] = [];
  date: string = "";
  filteredItensCard1: any[] = [];

  pedidosPendentes: any[] = [];
  filterPedidosPendentes: any[] = [];

  constructor(
    route: Router,
    store: LocalStore,
    dialog: MatDialog,
    private clienteService: ClienteService,
    public pedidoService: PedidoService,
    private spinner: NgxSpinnerService
  ) {
    super(route, store, dialog);
  }

  ngOnInit(): void {
    this.spinner.show();
    this.date = this.formatDate(new Date());
    this.obterClientes();
    this.obterPedidosPendentes();
  }

  obterClientes() {
    this.store.getData('clientes').subscribe((value: any) => {
      if (value) {
        this.clientes = value;

        this.itensCard1 = value
          .filter((client: any) => client.diaPagamento && client.diaPagamento > 0)
          .sort((a: any, b: any) => a.diaPagamento - b.diaPagamento);

        this.filteredItensCard1 = this.itensCard1;
        this.spinner.hide();
      } else {
        this.clienteService.obterTodosClientes().subscribe(clients => {
          this.store.setData('clientes', clients);
          this.spinner.hide();
        });
      }
    });
  }

  filterClients(searchTerm: any): void {
    this.filteredItensCard1 = this.itensCard1.filter(client =>
      client.nome.toLowerCase().includes(searchTerm.value.toLowerCase())
    );
  }

  obterPedidosPendentes() {
    this.store.getData('pedidos-pendentes').subscribe(x => {
      if (x) {
        this.pedidosPendentes = this.pedidoService.getPedidosAgrupadosPorCliente(x);
        this.filterPedidosPendentes = this.pedidosPendentes;
      } else {
        this.pedidoService.obterPedidosPendentes().subscribe(x => this.store.setData('pedidos-pendentes', x));
      }
    })
  }

  filterFiados(searchTerm: any): void {
    this.filterPedidosPendentes = this.pedidosPendentes.filter(pedido =>
      pedido.cliente.toLowerCase().includes(searchTerm.value.toLowerCase())
    );
  }

  private formatDate(date: Date): string {
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    return `${month}/${year}`;
  }

  openDetails(item: any) {
    if (item) {
      const componentType = PedidosPendentesClienteComponent;
      const inputData = item;
      this.openCustomDialog({ componentType, inputData });
    }
  }
}
