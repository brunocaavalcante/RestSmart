import { Component, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-lista-clientes',
  templateUrl: './lista-clientes.component.html',
  styleUrls: ['./lista-clientes.component.css']
})
export class ListaClientesComponent extends BaseComponent implements OnInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  pageSize: number = 2;
  pageSizeOptions: number[] = [2, 5, 10];
  pageIndex: number = 0;
  lista: any[] = [];
  itens: any[] = [];

  constructor(router: Router, store: LocalStore, private service: ClienteService) {
    super(router, store);
  }

  ngOnInit() {
    if (this.lista.length == 0) {
      this.service.obterTodosClientes().subscribe(value => {
        this.lista = value; console.log(this.lista);
        this.itens = value.map(x => x.nome)
      });
    }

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

  pesquisar(value: any) {
    console.log(value);
  }
}
