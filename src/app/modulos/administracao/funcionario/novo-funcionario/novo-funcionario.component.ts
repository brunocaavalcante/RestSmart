import { AfterViewInit, Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { FuncionarioModel } from 'src/app/core/models/funcionario.model';
import { EnderecoService } from 'src/app/core/services/endereco.service';
import { FuncionarioService } from 'src/app/core/services/funcionario.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { ValidaData, cepValidator, telefoneValidator } from 'src/app/core/validations/ultils.validation';
import { GerenciaCargoComponent } from '../gerencia-cargo/gerencia-cargo.component';
import { Observable, finalize } from 'rxjs';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-novo-funcionario',
  templateUrl: './novo-funcionario.component.html',
  styleUrls: ['./novo-funcionario.component.css']
})
export class NovoFuncionarioComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  form!: FormGroup;
  funcionario!: FuncionarioModel;
  editar: boolean = false;
  title: string = "Cadastro de Funcionários";
  listaCargos: any[] = [];
  uploadPercent?: Observable<number | undefined>;
  downloadURL: string = ""; alterouImg: boolean = false;
  filePath: string = "";

  constructor(router: Router, store: LocalStore, private fb: FormBuilder, private enderecoService: EnderecoService, dialog: MatDialog,
    private service: FuncionarioService, private storage: AngularFireStorage, private spinner: NgxSpinnerService
  ) {
    super(router, store, dialog);

    this.validationMessages = {
      nome: {
        required: 'Informe o Nome',
      },
      telefone: {
        required: 'Informe o telefone',
        telefoneInvalido: 'Telefone inválido',
      },
      telefoneAuxiliar: {
        required: 'Informe o telefone',
        telefoneInvalido: 'Telefone inválido',
      },
      logradouro: {
        required: 'Informe o Logradouro',
      },
      salario: {
        required: 'Informe o Salário',
      },
      cargo: {
        required: 'Informe o Cargo',
      },
      numero: {
        required: 'Informe o Número',
      },
      bairro: {
        required: 'Informe o Bairro',
      },
      cep: {
        required: 'Informe o CEP',
        cepInvalido: 'CEP em formato inválido'
      },
      cidade: {
        required: 'Informe a Cidade',
      },
      estado: {
        required: 'Informe o Estado',
      },
      dataNascimento: {
        required: 'Informe a data de nascimento',
        dataInvalida: 'Data no formato inválido.'
      }
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngOnInit() {

    this.store.getData('funcionario').subscribe(value => {
      if (value) { this.funcionario = value; this.title = "Editar Funcionário"; }
    });

    this.form = this.fb.group({
      nome: ['', [Validators.required]],
      telefone: ['', [Validators.required, telefoneValidator]],
      telefoneAuxiliar: ['', [telefoneValidator]],
      dataNascimento: ['', [Validators.required, ValidaData]],
      sexo: ['', [Validators.required]],
      salario: ['', [Validators.required]],
      cargo: ['', [Validators.required]],
      endereco: this.fb.group({
        logradouro: [{ value: '', disabled: true }, [Validators.required]],
        numero: ['', [Validators.required]],
        complemento: [''],
        bairro: [{ value: '', disabled: true }, [Validators.required]],
        cep: ['', [Validators.required, cepValidator]],
        cidade: [{ value: '', disabled: true }, [Validators.required]],
        estado: [{ value: '', disabled: true }, [Validators.required]]
      })
    });

    this.service.obterTodosCargos().subscribe(x => this.listaCargos = x);
    this.form.patchValue({ sexo: '1' });
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);

    if (this.funcionario) {
      this.editar = true;
      this.form.patchValue({
        nome: this.funcionario.nome,
        telefone: this.funcionario.telefone,
        telefoneAuxiliar: this.funcionario.telefoneAuxiliar,
        sexo: this.funcionario.sexo,
        dataNascimento: this.funcionario.dataNascimento,
        salario: this.funcionario.salario,
        cargo: this.funcionario.cargo.id,
        endereco: {
          cep: this.funcionario.endereco.cep,
          logradouro: this.funcionario.endereco.logradouro,
          bairro: this.funcionario.endereco.bairro,
          cidade: this.funcionario.endereco.cidade,
          estado: this.funcionario.endereco.estado,
          numero: this.funcionario.endereco.numero,
          complemento: this.funcionario.endereco.complemento
        }
      });

      this.downloadURL = this.funcionario.photo;
      this.filePath = this.funcionario.refImagem;
    }
  }

  salvar() {
    if (!this.usuario) {
      this.openDialog('Atenção', "Sessão expirada, por favor faça login novamente!", DialogType.Erro)
        .afterClosed().subscribe((value: any) => {
          this.router.navigate(['/usuario/login']);
        });
    }
    else if (this.form.dirty || this.alterouImg && this.form.valid) {
      this.form.get('endereco.logradouro')?.enable();
      this.form.get('endereco.bairro')?.enable();
      this.form.get('endereco.cep')?.enable();
      this.form.get('endereco.cidade')?.enable();
      this.form.get('endereco.estado')?.enable();

      this.funcionario = Object.assign({}, this.funcionario, this.form.value);
      this.funcionario.cargo = this.listaCargos.find(x => x.id == this.funcionario.cargo);
      this.funcionario.refImagem = this.filePath;
      this.funcionario.photo = this.downloadURL;

      if (this.editar == false) {
        this.service.criarFuncionario(this.funcionario!).then((value) => {
          this.openDialog('Atenção', "Operação realizada com sucesso!", DialogType.Sucesso);
          this.router.navigate(['/administracao/funcionario/']);
        })
          .catch(erro => this.openDialog('Atenção', "Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
      }

      if (this.editar) {
        this.service.atualizarFuncionario(this.funcionario!).then((value) => {
          this.openDialog('Atenção', "Operação realizada com sucesso!", DialogType.Sucesso);
          this.router.navigate(['/administracao/funcionario/']);
        })
          .catch(erro => this.openDialog('Atenção', "Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
      }

      this.form.get('endereco.logradouro')?.disable();
      this.form.get('endereco.bairro')?.disable();
      this.form.get('endereco.cep')?.disable();
      this.form.get('endereco.cidade')?.disable();
      this.form.get('endereco.estado')?.disable();
      this.store.reset('funcionario');
    }
    else if (!this.form.dirty && this.editar) {
      this.openDialog('Atenção', "Não houve mudança nos dados por favor verifique!", DialogType.Aviso);
    }
  }

  cancelar() {
    if (this.editar == false) this.removeImage();
    this.store.reset('funcionario');
    this.router.navigate(['/administracao/funcionario/']);
  }

  openPopupAddCargo() {
    const componentType = GerenciaCargoComponent;
    const inputData = {};
    this.openCustomDialog({ componentType, inputData }, "1000px");
  }

  buscarEndereco(event: any) {
    this.enderecoService.getEnderecoByCep(event.target.value).subscribe(
      (data: any) => {
        this.form.patchValue({
          endereco: {
            logradouro: data.logradouro,
            bairro: data.bairro,
            cidade: data.localidade,
            estado: data.uf
          }
        });
      },
      (error: any) => {
        console.error(error);
        this.limparEndereco();
      }
    );
  }

  limparEndereco() {
    this.form.patchValue({
      endereco: {
        logradouro: "",
        bairro: "",
        cidade: "",
        estado: ""
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    const id = Date.now();

    if (file.type.split('/')[0] !== 'image') {
      this.openDialog('Atenção!', 'Selecione um arquivo de imagem válido (PNG ou JPEG).', DialogType.Erro);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.openDialog('Atenção', 'O arquivo é muito grande. O tamanho máximo permitido é de 5MB.', DialogType.Erro);
      return;
    }

    this.spinner.show();
    if (!this.filePath) this.filePath = `funcionarios/${id}`;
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
}
