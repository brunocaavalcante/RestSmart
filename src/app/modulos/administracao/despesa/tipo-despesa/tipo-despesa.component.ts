import { AfterViewInit, Component, ElementRef, OnInit, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogConfirmComponent } from 'src/app/core/components/dialogs/dialog-confirm/dialog-confirm.component';
import { DialogCustomComponent } from 'src/app/core/components/dialogs/dialog-custom/dialog-custom.component';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { TipoDespesaModel } from 'src/app/core/models/despesa.model';
import { DespesaService } from 'src/app/core/services/despesa.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-tipo-despesa',
  templateUrl: './tipo-despesa.component.html',
  styleUrls: ['./tipo-despesa.component.css']
})
export class TipoDespesaComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  form!: FormGroup;
  editar: boolean = false;
  title: string = "Novo tipo despesa";
  tipoDespesa!: TipoDespesaModel;
  lista: TipoDespesaModel[] = [];

  pageSize: number = 3;
  pageSizeOptions: number[] = [2, 5, 10];
  pageIndex: number = 0;
  listaAux: any[] = [];

  constructor(router: Router, store: LocalStore, private service: DespesaService, private fb: FormBuilder, private dialogRef: MatDialogRef<DialogCustomComponent>, dialog: MatDialog, private el: ElementRef) {
    super(router, store, dialog);

    this.validationMessages = {
      describe: {
        required: 'Campo obrigatório!',
        minlength: 'A descrição ser maior que 3 caracteres'
      }
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);

    this.paginator._intl.firstPageLabel = 'Primeira página';
    this.paginator._intl.lastPageLabel = 'Última página';
    this.paginator._intl.nextPageLabel = 'Próxima página';
    this.paginator._intl.previousPageLabel = 'Página anterior';
    this.paginator._intl.itemsPerPageLabel = 'Itens por página';
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(3)]]
    });

    this.service.obterTodosTipoDespesas().subscribe(x => { this.lista = x; });
  }

  salvar() {
    if (this.form.dirty && this.form.valid) {
      this.tipoDespesa = Object.assign({}, this.tipoDespesa, this.form.value);

      if (this.lista.some(x => x.nome == this.tipoDespesa.nome)) {
        this.openDialog("Atenção!", "O tipo despesa já esta na lista, por favor verifique!", DialogType.Aviso);
        return;
      }

      if (this.editar == false) {
        this.service.criarTipoDespesa(this.tipoDespesa!).then((value) => {
          this.openDialog("Atenção!", "Operação realizada com sucesso!", DialogType.Sucesso);
        })
          .catch(erro => this.openDialog("Atenção!", "Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
      }

      if (this.editar) {
        this.service.atualizarTipoDespesa(this.tipoDespesa!).then((value) => {
          this.openDialog("Atenção!", "Operação realizada com sucesso!", DialogType.Sucesso);
          this.form.controls['nome'].setValue('');
        })
          .catch(erro => this.openDialog("Atenção!", "Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
        this.editar = false;
      }
    }
  }

  onPageChange(event: any): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
  }

  excluir(item: any) {
    if (item) this.openDialogConfirmarExclusao(item);
  }

  atualizar(item: any) {
    if (item) {
      this.form.controls['nome'].setValue(item.nome);
      this.editar = true;
      this.tipoDespesa = item;
    } else {
      this.openDialog("Atenção!", "Error ao editar, tente novamente!", DialogType.Erro);
    }
  }

  protected openDialogConfirmarExclusao(item: any): void {

    const data: DialogData = {
      title: 'Deseja excluir o registro? A exclusão sera permanente.',
      okButton: 'EXCLUIR',
      cancelButton: 'CANCELAR',
    };

    const dialogRef = this.dialog.open(DialogConfirmComponent, { width: '500px', data: data });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {

        this.service.excluirTipoDespesa(item).then(() => {
          this.openDialog("Operação efetuada com sucesso!", "", DialogType.Sucesso);
        })
          .catch((error) => {
            console.error(error);
            this.openDialog("Atenção", "Error ao exluir o funcionario, tente novamente!", DialogType.Erro);
          });
      }
    });
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
