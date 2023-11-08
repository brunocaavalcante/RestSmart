import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogConfirmComponent } from 'src/app/core/components/dialogs/dialog-confirm/dialog-confirm.component';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { LocalStore } from 'src/app/core/stores/local.store';
import { DetalheFuncionarioComponent } from '../detalhe-funcionario/detalhe-funcionario.component';
import { NgxSpinnerService } from 'ngx-spinner';
import { FuncionarioService } from 'src/app/core/services/funcionario.service';
import { AngularFireStorage } from '@angular/fire/compat/storage';

@Component({
  selector: 'app-lista-funcionarios',
  templateUrl: './lista-funcionarios.component.html',
  styleUrls: ['./lista-funcionarios.component.css']
})
export class ListaFuncionariosComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  pageSize: number = 5;
  pageSizeOptions: number[] = [2, 5, 10];
  pageIndex: number = 0;
  lista: any[] = [];
  listaAux: any[] = [];
  itens: any[] = [];

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private spinner: NgxSpinnerService, private service: FuncionarioService,
    private storage: AngularFireStorage) {
    super(route, store, dialog);
  }

  ngOnInit() {
    this.store.getData('funcionarios').subscribe((value: any) => {
      this.spinner.show();
      if (value) {
        this.lista = value; this.listaAux = value;
        this.itens = value.map((x: { nome: any; }) => x.nome);
      }
      else this.obterFuncionarios();
      this.spinner.hide();
    });

  }

  obterFuncionarios() {
    this.service.obterTodosFuncionarios().subscribe(value => {
      this.lista = value; this.listaAux = value;
      this.itens = value.map(x => x.nome);
      this.store.setData('funcionarios', value);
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

  excluir(item: any) {
    if (item) this.openDialogConfirmarExclusao(item);
  }

  detalhes(item: any) {
    const componentType = DetalheFuncionarioComponent;
    const inputData = item;
    this.openCustomDialog({ componentType, inputData });
  }

  editar(item: any) {
    if (item) {
      this.store.setData('funcionario', item);
      this.router.navigate(['/administracao/funcionario/cadastro']);
    } else {
      this.openDialog("Atenção!", "Error ao editar o funcionario, tente novamente!", DialogType.Erro);
    }
  }

  removeImage(item: any) {
    if (item.refImagem)
      this.storage.ref(item.refImagem).delete();
  }

  protected openDialogConfirmarExclusao(item: any): void {

    const data: DialogData = {
      title: 'Deseja excluir o funcionario? A exclusão sera permanente.',
      okButton: 'EXCLUIR',
      cancelButton: 'CANCELAR',
    };

    const dialogRef = this.dialog.open(DialogConfirmComponent, { width: '500px', data: data });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.spinner.show();

        this.service.excluirFuncionario(item).then(() => {
          this.removeImage(item);
          this.openDialog("Operação efetuada com sucesso!", "", DialogType.Sucesso);
        })
          .catch((error) => {
            console.error(error);
            this.openDialog("Atenção", "Error ao exluir o funcionário, tente novamente!", DialogType.Erro);
          });

        this.spinner.hide();
      }
    });
  }
}
