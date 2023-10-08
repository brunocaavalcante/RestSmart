import { AfterViewInit, Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { FormControlName, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogAvisoComponent } from 'src/app/core/components/dialogs/dialog-aviso/dialog-aviso.component';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { ProdutoModel } from 'src/app/core/models/produto.model';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-novo-produto',
  templateUrl: './novo-produto.component.html',
  styleUrls: ['./novo-produto.component.css']
})
export class NovoProdutoComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  form!: FormGroup;
  editar: boolean = false;
  title: string = "Cadastro de Produto";
  produto!: ProdutoModel;

  constructor(router: Router, store: LocalStore, private dialog: MatDialog, private produtoService: ProdutoService) {
    super(router, store);
  }

  ngAfterViewInit(): void {
    throw new Error('Method not implemented.');
  }

  ngOnInit(): void {
    throw new Error('Method not implemented.');
  }

  salvar() {
    if (!this.usuario) {
      this.openDialog("Sessão expirada, por favor faça login novamente!", DialogType.Erro)
        .afterClosed().subscribe((value: any) => {
          this.router.navigate(['/usuario/login']);
        });
    }
    else if (this.form.dirty && this.form.valid) {
      this.produto = Object.assign({}, this.produto, this.form.value);

      if (this.editar == false) {
        this.produtoService.criarProduto(this.produto!).then((value) => {
          this.router.navigate(['/produto/']);
        })
          .catch(erro => this.openDialog("Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
      }

      if (this.editar) {
        this.produtoService.atualizarProduto(this.produto!).then((value) => {
          this.router.navigate(['/produto/']);
        })
          .catch(erro => this.openDialog("Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
      }

      this.store.reset('produto');
    }
    else if (!this.form.dirty && this.editar) {
      this.openDialog("Não houve mudança nos dados por favor verifique!", DialogType.Aviso);
    }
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
