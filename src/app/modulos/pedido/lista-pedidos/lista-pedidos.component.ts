import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-lista-pedidos',
  templateUrl: './lista-pedidos.component.html',
  styleUrls: ['./lista-pedidos.component.css']
})
export class ListaPedidosComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  pageSize: number = 10;
  pageSizeOptions: number[] = [5, 10, 15];
  pageIndex: number = 0;
  lista: any[] = [];
  listaAux: any[] = [];
  listaStatus: any[] = ["Pendente", "Pago", "Enviado", "Cancelado", "Fiado"];
  itens: any[] = [];

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private service: PedidoService) {
    super(route, store, dialog);
  }

  ngOnInit(): void {
    this.service.obterTodosPedidos().subscribe(x => this.lista = x);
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

  detalhes(item: any) { }
  editar(item: any) { }
  excluir(item: any) { }
  alterarStatus(item: any, event: any) {
    if (item && event.target.value) {
      item.status = event.target.value;

      this.service.atualizarPedido(item).then(x => console.log('status atualizado'))
        .catch(error => this.openDialog('Atenção', 'Erro ao processar dados tente novamente!', DialogType.Erro));
    }
  }
}
