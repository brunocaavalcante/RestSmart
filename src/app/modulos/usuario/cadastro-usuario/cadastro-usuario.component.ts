import { AfterViewInit, Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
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

  constructor(router: Router, store: LocalStore, private fb: FormBuilder, private enderecoService: EnderecoService,
    private usuarioService: UsuarioService, dialog: MatDialog) {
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
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.usuarioForm)
  }

  criarConta() {
    if (this.usuarioForm.dirty && this.usuarioForm.valid && this.usuario) {
      this.usuarioForm.get('endereco.logradouro')?.enable();
      this.usuarioForm.get('endereco.bairro')?.enable();
      this.usuarioForm.get('endereco.cep')?.enable();
      this.usuarioForm.get('endereco.cidade')?.enable();
      this.usuarioForm.get('endereco.estado')?.enable();
      this.usuario = Object.assign({}, this.usuario, this.usuarioForm.value);

      this.usuarioService.criarUsuario(this.usuario!).then((value) => {
        this.usuarioForm.get('endereco.logradouro')?.disable();
        this.usuarioForm.get('endereco.bairro')?.disable();
        this.usuarioForm.get('endereco.cep')?.disable();
        this.usuarioForm.get('endereco.cidade')?.disable();
        this.usuarioForm.get('endereco.estado')?.disable();
        this.openDialog("Atenção", "Operação realizada com sucesso!", DialogType.Sucesso);
        this.router.navigate(['/']);
      })
        .catch(erro => {
          console.log("Erro:" + erro)
          this.openDialog("Atenção", "Ocorreu um erro ao processar a operação, tente novamente!", DialogType.Erro);
        });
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
}
