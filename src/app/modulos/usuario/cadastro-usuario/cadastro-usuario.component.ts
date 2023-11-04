import { AfterViewInit, Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, finalize } from 'rxjs';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { UsuarioModel } from 'src/app/core/models/usuario.model';
import { EnderecoService } from 'src/app/core/services/endereco.service';
import { UsuarioService } from 'src/app/core/services/usuario.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { ValidaData, cepValidator, confirmarSenhaValidator, emailValidator, senhaValidator, telefoneValidator } from 'src/app/core/validations/ultils.validation';
@Component({
  selector: 'app-cadastro-usuario',
  templateUrl: './cadastro-usuario.component.html',
  styleUrls: ['./cadastro-usuario.component.css']
})
export class CadastroUsuarioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  usuarioForm!: FormGroup;
  uploadPercent?: Observable<number | undefined>;
  downloadURL: string = ""; alterouImg: boolean = false;
  filePath: string = "";
  editar: boolean = false;
  user!: UsuarioModel;
  showBtnEditar: boolean = false;
  title: string = "Cadastro de Usuário";

  constructor(router: Router, store: LocalStore, private fb: FormBuilder, private enderecoService: EnderecoService,
    private usuarioService: UsuarioService, dialog: MatDialog, private storage: AngularFireStorage, private spinner: NgxSpinnerService) {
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
      email: {
        required: 'Informe o email',
        emailInvalido: 'Email no formato inválido'
      },
      senha: {
        required: 'Informe a senha',
        senhaInvalida: 'A senha deve conter pelo menos um caractere especial, uma letra, um número e deve ter entre 6 e 8 caracteres.'
      },
      confirmarSenha: {
        required: 'Informe a confirmação da senha',
        senhasNaoCorrespondem: 'As senhas informadas não correspondem'
      },
      dataNascimento: {
        required: 'Informe a data de nascimento',
        dataInvalida: 'Data no formato inválido.'
      },
      logradouro: {
        required: 'Informe o Logradouro',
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
      }
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngOnInit() {

    this.usuarioForm = this.fb.group({
      nome: ['', [Validators.required]],
      telefone: ['', [Validators.required, telefoneValidator]],
      telefoneAuxiliar: ['', [telefoneValidator]],
      email: ['', [Validators.required, emailValidator]],
      senha: ['', [Validators.required, senhaValidator]],
      confirmarSenha: ['', [Validators.required]],
      dataNascimento: ['', [Validators.required, ValidaData]],
      sexo: ['', [Validators.required]],
      endereco: this.fb.group({
        logradouro: [{ value: '', disabled: true }, [Validators.required]],
        numero: ['', [Validators.required]],
        complemento: [''],
        bairro: [{ value: '', disabled: true }, [Validators.required]],
        cep: ['', [Validators.required, cepValidator]],
        cidade: [{ value: '', disabled: true }, [Validators.required]],
        estado: [{ value: '', disabled: true }, [Validators.required]]
      })
    }, {
      validator: confirmarSenhaValidator('senha', 'confirmarSenha')
    });

    this.usuarioForm.patchValue({ sexo: '1' });
    this.carregarUsuario();
  }

  carregarUsuario() {
    this.store.getData('usuario').subscribe(user => {
      if (user) {
        this.editar = true;
        this.user = user;
        this.title = "Detalhes do Usuário";
        this.downloadURL = user.photo ?? "";
        this.filePath = user.refPhoto ?? "";
        this.habiliarCampos(false);
        this.showBtnEditar = true;

        this.usuarioForm.patchValue({
          nome: user.nome,
          telefone: user.telefone,
          telefoneAuxiliar: user.telefoneAuxiliar,
          email: user.email,
          sexo: user.sexo,
          dataNascimento: user.dataNascimento,
          senha: user.senha,
          confirmarSenha: user.senha,
          endereco: {
            logradouro: user.endereco.logradouro,
            numero: user.endereco.numero,
            complemento: user.endereco.complemento,
            bairro: user.endereco.bairro,
            cep: user.endereco.cep,
            cidade: user.endereco.cidade,
            estado: user.endereco.estado
          }
        });
      }
    });
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.usuarioForm);
    console.log(this.usuarioForm);
  }

  salvar() {
    if ((this.usuarioForm.dirty || this.alterouImg) && this.usuarioForm.valid && this.usuario) {
      this.usuarioForm.get('endereco.logradouro')?.enable();
      this.usuarioForm.get('endereco.bairro')?.enable();
      this.usuarioForm.get('endereco.cep')?.enable();
      this.usuarioForm.get('endereco.cidade')?.enable();
      this.usuarioForm.get('endereco.estado')?.enable();
      this.user = Object.assign({}, this.user, this.usuarioForm.value);
      this.user!.refPhoto = this.filePath ?? "";
      this.user!.photo = this.downloadURL ?? "";

      if (this.editar) {
        this.usuarioService.atualizarUsuario(this.user).then((value) => {
          this.usuarioForm.get('endereco.logradouro')?.disable();
          this.usuarioForm.get('endereco.bairro')?.disable();
          this.usuarioForm.get('endereco.cep')?.disable();
          this.usuarioForm.get('endereco.cidade')?.disable();
          this.usuarioForm.get('endereco.estado')?.disable();
          this.redirecionarPara('/usuario/');
          this.openDialog("Atenção", "Operação realizada com sucesso!", DialogType.Sucesso);
        })
          .catch(erro => {
            console.error(erro);
            this.openDialog("Atenção", "Ocorreu um erro ao processar a operação, tente novamente!", DialogType.Erro);
          });
      }
      else {
        this.usuarioService.criarUsuario(this.user!).then((value) => {
          this.usuarioForm.get('endereco.logradouro')?.disable();
          this.usuarioForm.get('endereco.bairro')?.disable();
          this.usuarioForm.get('endereco.cep')?.disable();
          this.usuarioForm.get('endereco.cidade')?.disable();
          this.usuarioForm.get('endereco.estado')?.disable();
          this.openDialog("Atenção", "Operação realizada com sucesso!", DialogType.Sucesso);
          this.redirecionarPara('/usuario/');
        })
          .catch(erro => {
            console.log("Erro:" + erro)
            this.openDialog("Atenção", "Ocorreu um erro ao processar a operação, tente novamente!", DialogType.Erro);
          });
      }
      this.store.reset('usuario');
    }
    else if (!this.usuarioForm.dirty && !this.alterouImg) {
      this.openDialog("Atenção", "Nenhum dado foi alterado!", DialogType.Erro);
    }
  }

  buscarEndereco(event: any) {
    this.enderecoService.getEnderecoByCep(event.target.value).subscribe(
      (data: any) => {
        this.usuarioForm.patchValue({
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
    this.usuarioForm.patchValue({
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
    if (!this.filePath) this.filePath = `usuarios/${id}`;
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

  edicao() {
    this.habiliarCampos(true);
    this.showBtnEditar = false;
  }

  cancelar() {
    this.redirecionarPara('/usuario/');
    this.store.reset('usuario');
  }

  habiliarCampos(enable: boolean) {
    if (enable) {
      this.usuarioForm.get('nome')?.enable();
      this.usuarioForm.get('sexo')?.enable();
      this.usuarioForm.get('telefone')?.enable();
      this.usuarioForm.get('telefoneAuxiliar')?.enable();
      this.usuarioForm.get('email')?.enable();
      this.usuarioForm.get('dataNascimento')?.enable();
      this.usuarioForm.get('endereco.numero')?.enable();
      this.usuarioForm.get('endereco.complemento')?.enable();
      this.usuarioForm.get('endereco.cep')?.enable();
    }
    else {
      this.usuarioForm.get('nome')?.disable();
      this.usuarioForm.get('sexo')?.disable();
      this.usuarioForm.get('telefone')?.disable();
      this.usuarioForm.get('telefoneAuxiliar')?.disable();
      this.usuarioForm.get('email')?.disable();
      this.usuarioForm.get('dataNascimento')?.disable();
      this.usuarioForm.get('endereco.numero')?.disable();
      this.usuarioForm.get('endereco.complemento')?.disable();
      this.usuarioForm.get('endereco.cep')?.disable();
    }
  }
}
