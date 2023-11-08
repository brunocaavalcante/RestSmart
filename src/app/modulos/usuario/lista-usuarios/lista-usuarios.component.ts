import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { UsuarioService } from 'src/app/core/services/usuario.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-lista-usuarios',
  templateUrl: './lista-usuarios.component.html',
  styleUrls: ['./lista-usuarios.component.css']
})
export class ListaUsuariosComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  pageSize: number = 5;
  pageSizeOptions: number[] = [2, 5, 10];
  pageIndex: number = 0;
  lista: any[] = [];
  listaAux: any[] = [];
  itens: any[] = [];

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private spinner: NgxSpinnerService, private service: UsuarioService) {
    super(route, store, dialog);
  }

  ngOnInit() {
    this.spinner.show();
    setTimeout(() => {
      this.store.getData('users').subscribe((value: any) => {
        if (value) {
          this.lista = value; this.listaAux = value;
          this.itens = value.map((x: { nome: any; }) => x.nome);
        }
        else this.obterUsuarios();
      });
      this.spinner.hide();
    });
  }

  obterUsuarios() {
    this.service.obterTodosUsuarios().subscribe(value => {
      this.lista = value; this.listaAux = value;
      this.itens = value.map(x => x.nome);
      this.store.setData('users', value);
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
    this.paginator.firstPage();
  }

  detalhes(item: any) {
    if (item) {
      this.store.setData('usuario', item);
      this.router.navigate(['/usuario/cadastro']);
    } else {
      this.openDialog("Atenção!", "Error ao processar operação, tente novamente!", DialogType.Erro);
    }
  }
}
