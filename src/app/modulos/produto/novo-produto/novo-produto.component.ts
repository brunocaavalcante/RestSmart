import { AfterViewInit, Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogAvisoComponent } from 'src/app/core/components/dialogs/dialog-aviso/dialog-aviso.component';
import { DialogCustomComponent } from 'src/app/core/components/dialogs/dialog-custom/dialog-custom.component';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { CategoriaProdutoModel, ProdutoModel } from 'src/app/core/models/produto.model';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { NovaCategoriaProdutoComponent } from '../nova-categoria-produto/nova-categoria-produto.component';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { Observable, finalize } from 'rxjs';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-novo-produto',
  templateUrl: './novo-produto.component.html',
  styleUrls: ['./novo-produto.component.css']
})
export class NovoProdutoComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  form!: FormGroup;
  editar: boolean = false;
  alterouImg: boolean = false;
  title: string = "Cadastro de Produto";
  produto?: ProdutoModel;
  listaStatus = ['Ativo', 'Inativo'];
  listaCategorias: CategoriaProdutoModel[] = [];
  uploadPercent?: Observable<number | undefined>;
  downloadURL: string = "";
  filePath: string = "";

  constructor(router: Router, store: LocalStore, private dialog: MatDialog, private produtoService: ProdutoService,
    private fb: FormBuilder, private storage: AngularFireStorage, private spinner: NgxSpinnerService) {
    super(router, store);


    this.validationMessages = {
      nome: {
        required: 'Campo obrigatório!',
        minlength: 'O nome ser maior que 3 caracteres'
      },
      descricao: {
        required: 'Campo obrigatório!',
      },
      valorCusto: {
        required: 'Campo obrigatório!',
      },
      valorVenda: {
        required: 'Campo obrigatório!',
      },
      categoria: {
        required: 'Campo obrigatório!',
      },
      status: {
        required: 'Campo obrigatório!',
      }
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(3)]],
      descricao: ['', [Validators.required]],
      valorCusto: ['', [Validators.required]],
      valorVenda: ['', [Validators.required]],
      categoria: ['', [Validators.required]],
      status: ['', [Validators.required]],
      disponibilidade: ['', [Validators.required]],
    });
    this.form.patchValue({ disponibilidade: 'true' });
    this.populaCategoria();

    this.store.getData('produto').subscribe(value => {
      if (value) {
        this.produto = value;
        this.downloadURL = this.produto?.urlImagem ?? "";
        this.filePath = this.produto?.refImagem ?? "";
        this.title = "Editar Produto";
        this.carregaProduto(value);
        this.editar = true;
      }
    });
  }

  carregaProduto(item: ProdutoModel) {
    this.form.patchValue({ nome: item.nome });
    this.form.patchValue({ descricao: item.descricao });
    this.form.patchValue({ valorCusto: this.formataValor(item.valorCusto) });
    this.form.patchValue({ valorVenda: this.formataValor(item.valorVenda) });
    this.form.patchValue({ categoria: item.categoriaProduto.id });
    this.form.patchValue({ status: item.status });
  }

  populaCategoria() {
    this.produtoService.obterCategorias().subscribe(x => this.listaCategorias = x);
  }

  salvar() {
    if (!this.usuario) {
      this.openDialog("Sessão expirada, por favor faça login novamente!", DialogType.Erro)
        .afterClosed().subscribe((value: any) => {
          this.removeImage();
          this.router.navigate(['/usuario/login']);
        });
    }
    else if (this.form.dirty || this.alterouImg && this.form.valid) {
      this.spinner.show();
      const model = Object.assign({}, this.produto, this.form.value);

      this.produto = {
        nome: model.nome,
        descricao: model.descricao,
        disponibilidade: model.disponibilidade,
        categoriaProduto: this.listaCategorias.find(x => x.id == model.categoria)!,
        refImagem: this.filePath,
        urlImagem: this.downloadURL,
        status: model.status,
        id: model.id,
        valorCusto: this.stringToDecimal(model.valorCusto) ?? 0,
        valorVenda: this.stringToDecimal(model.valorVenda) ?? 0
      };

      if (this.editar == false) {
        this.produtoService.criarProduto(this.produto!).then((value) => {
          this.openDialog("Operação realizada com sucesso!", DialogType.Sucesso);
          this.router.navigate(['/produto/']);
          this.spinner.hide();
        })
          .catch(erro => {
            this.openDialog("Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro);
            this.removeImage();
            this.spinner.hide();
          });
      }

      if (this.editar) {
        this.produtoService.atualizarProduto(this.produto!).then((value) => {
          this.openDialog("Operação realizada com sucesso!", DialogType.Sucesso);
          this.router.navigate(['/produto/']);
          this.spinner.hide();
        })
          .catch(erro => {
            this.openDialog("Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro);
            this.spinner.hide();
          });
      }

      this.store.reset('produto');
    }
    else if (!this.form.dirty && this.editar) {
      this.openDialog("Não houve mudança nos dados por favor verifique!", DialogType.Aviso);
    }
  }

  cancelar() {
    if (this.editar == false) this.removeImage();
    this.router.navigate(['/produto/']);
    this.store.reset('produto');
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    const id = Date.now();

    if (file.type.split('/')[0] !== 'image') {
      this.openDialog('Selecione um arquivo de imagem válido (PNG ou JPEG).', DialogType.Erro);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.openDialog('O arquivo é muito grande. O tamanho máximo permitido é de 5MB.', DialogType.Erro);
      return;
    }

    this.spinner.show();
    if (!this.filePath) this.filePath = `produtos/${id}`;
    const fileRef = this.storage.ref(this.filePath);
    const task = this.storage.upload(this.filePath, file);

    this.uploadPercent = task.percentageChanges();

    task.snapshotChanges().pipe(
      finalize(() => {
        fileRef.getDownloadURL().subscribe(value => this.downloadURL = value);
        this.alterouImg = true;
        this.spinner.hide();
      })
    ).subscribe();
  }

  removeImage() {
    if (this.filePath)
      this.storage.ref(this.filePath).delete();
  }

  openPopupAddCategoria() {
    const componentType = NovaCategoriaProdutoComponent;
    const inputData = {};
    this.openCustomDialog({ componentType, inputData });
  }

  openCustomDialog(data: any): void {
    this.dialog.open(DialogCustomComponent, {
      width: '550px',
      data: data
    });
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
