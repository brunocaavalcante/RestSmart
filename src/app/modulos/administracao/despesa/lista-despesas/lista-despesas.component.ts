import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogConfirmComponent } from 'src/app/core/components/dialogs/dialog-confirm/dialog-confirm.component';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { DespesaService } from 'src/app/core/services/despesa.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { obterData } from 'src/app/core/ultils/ultils';
import { DetalheDespesaComponent } from '../detalhe-despesa/detalhe-despesa.component';

@Component({
  selector: 'app-lista-despesas',
  templateUrl: './lista-despesas.component.html',
  styleUrls: ['./lista-despesas.component.css']
})
export class ListaDespesasComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  pageSize: number = 10;
  pageSizeOptions: number[] = [5, 10, 15];
  listaStatus: any[] = ["Pendente", "Pago", "Cancelado"];
  pageIndex: number = 0;
  listaBar: string[] = [];
  lista: any[] = [];
  listaAux: any[] = [];
  dtInicio!: string;
  dtFim!: string;
  titulo: string = "";
  status: string = "";

  constructor(router: Router, store: LocalStore, dialog: MatDialog, private service: DespesaService, private spinner: NgxSpinnerService) {
    super(router, store, dialog);
  }

  ngOnInit(): void {
    this.spinner.show();
    setTimeout(() => {
      this.dtInicio = obterData();
      this.dtFim = obterData();
      this.carregarDespesas();
    });
    this.spinner.hide();
  }

  ngAfterViewInit(): void {
    this.paginator._intl.firstPageLabel = 'Primeira página';
    this.paginator._intl.lastPageLabel = 'Última página';
    this.paginator._intl.nextPageLabel = 'Próxima página';
    this.paginator._intl.previousPageLabel = 'Página anterior';
    this.paginator._intl.itemsPerPageLabel = 'Itens por página';
  }

  carregarDespesas() {
    this.service.obterDespesasPorData(new Date(this.dtInicio.replace("-", ",")), new Date(this.dtFim.replace("-", ",")))
      .subscribe(x => {
        this.listaAux = x;
        this.listaBar = x.map((x: any) => x.titulo);
        this.filtraPesquisa();
      });
  }

  pesquisa(titulo: any) {
    this.titulo = titulo;
    this.filtraPesquisa();
  }

  pesquisaStatus(event: any) {
    this.status = event.target.value;
    this.filtraPesquisa();
  }

  detalhes(item: any) {
    if (item) {
      const componentType = DetalheDespesaComponent;
      const inputData = item;
      this.openCustomDialog({ componentType, inputData }, '700px');
    }
  }

  editar(item: any) {
    if (item) {
      this.store.setData('despesa', item);
      this.redirecionarPara('despesa/cadastro');
    }
  }

  excluir(item: any) {
    if (item) this.openDialogConfirmarExclusao(item);
  }

  filtraPesquisa() {
    this.lista = this.listaAux;
    if (this.status) {
      this.lista = this.lista.filter(x => x.status == this.status);
    }

    if (this.titulo) {
      this.lista = this.lista.filter(x => x.titulo == this.titulo);
    }

    this.paginator.firstPage();
  }

  onPageChange(event: any): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
  }

  calculaTotais(tipo: string) {
    var valor = 0;
    this.lista.forEach(x => {
      if (x.tipoPagamento?.nome && x.tipoPagamento.nome == tipo) {
        valor += x.valorTotal;
      }

      if (tipo == 'Total') valor += x.valorTotal;
    });
    return this.formataValor(valor);
  }

  openDialogConfirmarExclusao(item: any): void {

    const data: DialogData = {
      title: 'Deseja excluir a despesa? A exclusão sera permanente.',
      okButton: 'EXCLUIR',
      cancelButton: 'CANCELAR',
    };

    const dialogRef = this.dialog.open(DialogConfirmComponent, { width: '500px', data: data });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.service.excluirDespesa(item).then(() => {
          this.openDialog("Operação efetuada com sucesso!", "", DialogType.Sucesso);
        })
          .catch((error) => {
            console.error(error);
            this.openDialog("Atenção", "Error ao exluir, tente novamente!", DialogType.Erro);
          });
      }
    });
  }
}
