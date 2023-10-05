import { Component } from '@angular/core';

@Component({
  selector: 'app-lista-clientes',
  templateUrl: './lista-clientes.component.html',
  styleUrls: ['./lista-clientes.component.css']
})
export class ListaClientesComponent {
  pageSize: number = 2;
  pageSizeOptions: number[] = [2, 5, 10];
  pageIndex: number = 0;
  lista: any[] = [];

  onPageChange(event: any) { }
}
