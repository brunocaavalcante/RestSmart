import { AfterViewInit, Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogAvisoComponent } from 'src/app/core/components/dialogs/dialog-aviso/dialog-aviso.component';
import { DialogCustomComponent } from 'src/app/core/components/dialogs/dialog-custom/dialog-custom.component';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { CategoriaProdutoModel } from 'src/app/core/models/produto.model';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-nova-categoria-produto',
  templateUrl: './nova-categoria-produto.component.html',
  styleUrls: ['./nova-categoria-produto.component.css']
})
export class NovaCategoriaProdutoComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  form!: FormGroup;
  editar: boolean = false;
  title: string = "Cadastro de Categoria";
  categoria!: CategoriaProdutoModel;

  constructor(router: Router, store: LocalStore, private produtoService: ProdutoService, private fb: FormBuilder, private dialogRef: MatDialogRef<DialogCustomComponent>, private dialog: MatDialog) {
    super(router, store);

    this.validationMessages = {
      nome: {
        required: 'Campo obrigatório!',
        minlength: 'O nome ser maior que 3 caracteres'
      }
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  salvar() {
    if (this.form.dirty && this.form.valid) {
      this.categoria = Object.assign({}, this.categoria, this.form.value);

      if (this.editar == false) {
        this.categoria.ativa = true;

        this.produtoService.criarCategoriaProduto(this.categoria!).then((value) => {
          this.openDialog("Operação realizada com sucesso!", DialogType.Sucesso)
          this.closeDialog();
        })
          .catch(erro => this.openDialog("Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
      }
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }

  openDialog(text: string, tipo: DialogType): any {
    const data: DialogData = {
      title: 'Atenção!',
      description: text,
      okButton: '  OK  ',
      type: tipo
    };
    return this.dialog.open(DialogAvisoComponent, { width: '450px', data: data });
  }
}
