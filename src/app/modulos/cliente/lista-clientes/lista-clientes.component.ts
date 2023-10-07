import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogAvisoComponent } from 'src/app/core/components/dialogs/dialog-aviso/dialog-aviso.component';
import { DialogConfirmComponent } from 'src/app/core/components/dialogs/dialog-confirm/dialog-confirm.component';
import { DialogCustomComponent } from 'src/app/core/components/dialogs/dialog-custom/dialog-custom.component';
import { DialogData } from 'src/app/core/components/dialogs/dialog.model';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { DetalheClienteComponent } from '../detalhe-cliente/detalhe-cliente.component';

@Component({
  selector: 'app-lista-clientes',
  templateUrl: './lista-clientes.component.html',
  styleUrls: ['./lista-clientes.component.css']
})
export class ListaClientesComponent extends BaseComponent implements OnInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  pageSize: number = 5;
  pageSizeOptions: number[] = [2, 5, 10];
  pageIndex: number = 0;
  lista: any[] = [];
  listaAux: any[] = [];
  itens: any[] = [];

  constructor(router: Router, store: LocalStore, private service: ClienteService,
    private dialog: MatDialog, private spinner: NgxSpinnerService,) {
    super(router, store);
  }

  ngOnInit() {
    this.store.getData('clientes').subscribe((value: any) => {
      this.spinner.show();
      if (value) {
        this.lista = value; this.listaAux = value;
        this.itens = value.map((x: { nome: any; }) => x.nome);
      }
      else this.obterClientes();
      this.spinner.hide();
    });

  }

  obterClientes() {
    this.service.obterTodosClientes().subscribe(value => {
      this.lista = value; this.listaAux = value;
      this.itens = value.map(x => x.nome);
      this.store.setData('clientes', value);
    });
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
    if (value && value != '') {
      this.lista = this.listaAux.filter(x => x.nome.includes(value));
    } else {
      this.lista = this.listaAux;
    }
  }

  excluir(item: any) {
    if (item) this.openDialogConfirmarExclusao(item);
  }

  detalhes(item: any) {
    const componentType = DetalheClienteComponent;
    const inputData = item;
    this.openCustomDialog({ componentType, inputData });
  }

  editar(item: any) {
    if (item) {
      this.store.setData('cliente', item);
      this.router.navigate(['/cliente/cadastro']);
    } else {
      this.openDialogErro("Error ao editar o cliente, tente novamente!");
    }
  }

  openDialogErro(text: string): any {
    const data: DialogData = {
      title: 'Atenção!',
      description: text,
      okButton: '  OK  ',
      error: true
    };
    return this.dialog.open(DialogAvisoComponent, { width: '450px', data: data });
  }

  openDialogConfirmarExclusao(item: any): void {

    const data: DialogData = {
      title: 'Deseja excluir o cliente? A exclusão sera permanente.',
      okButton: 'EXCLUIR',
      cancelButton: 'CANCELAR'
    };

    const dialogRef = this.dialog.open(DialogConfirmComponent, { width: '500px', data: data });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.spinner.show();

        this.service.excluirCliente(item).then(() => {
          this.openDialogSucess();
        })
          .catch((error) => {
            console.error(error);
            this.openDialogErro("Error ao exluir o cliente, tente novamente!");
          });

        this.spinner.hide();
      }
    });
  }

  openDialogSucess() {
    const data: DialogData = {
      title: 'Cliente excluido com sucesso!',
      okButton: 'OK',
      sucess: true
    };
    this.dialog.open(DialogAvisoComponent, { width: '500px', data: data });
  }

  openCustomDialog(data: any): void {
    this.dialog.open(DialogCustomComponent, {
      width: '550px',
      data: data
    });
  }
}
