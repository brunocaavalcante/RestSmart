import { AfterViewInit, Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogAvisoComponent } from 'src/app/core/components/dialogs/dialog-aviso/dialog-aviso.component';
import { DialogData, DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { UsuarioModel } from 'src/app/core/models/usuario.model';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { EnderecoService } from 'src/app/core/services/endereco.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { cepValidator, telefoneValidator } from 'src/app/core/validations/ultils.validation';

@Component({
  selector: 'app-novo-cliente',
  templateUrl: './novo-cliente.component.html',
  styleUrls: ['./novo-cliente.component.css']
})
export class NovoClienteComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  usuarioForm!: FormGroup;
  cliente!: UsuarioModel;

  editar: boolean = false;
  title: string = "Cadastro de Clientes";

  constructor(router: Router, store: LocalStore, private fb: FormBuilder, private enderecoService: EnderecoService, private dialog: MatDialog,
    private clienteService: ClienteService) {
    super(router, store);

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

    this.store.getData('cliente').subscribe(value => {
      if (value) { this.cliente = value; this.title = "Editar Cliente"; }
    });

    this.usuarioForm = this.fb.group({
      nome: ['', [Validators.required]],
      telefone: ['', [Validators.required, telefoneValidator]],
      telefoneAuxiliar: ['', [telefoneValidator]],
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
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.usuarioForm);

    if (this.cliente) {
      this.editar = true;
      this.usuarioForm.patchValue({
        nome: this.cliente.nome,
        telefone: this.cliente.telefone,
        telefoneAuxiliar: this.cliente.telefoneAuxiliar,
        endereco: {
          cep: this.cliente.endereco.cep,
          logradouro: this.cliente.endereco.logradouro,
          bairro: this.cliente.endereco.bairro,
          cidade: this.cliente.endereco.cidade,
          estado: this.cliente.endereco.estado,
          numero: this.cliente.endereco.numero
        }
      });
    }
  }

  salvar() {
    if (!this.usuario) {
      this.openDialog("Sessão expirada, por favor faça login novamente!", DialogType.Erro)
        .afterClosed().subscribe((value: any) => {
          this.router.navigate(['/usuario/login']);
        });
    }
    else if (this.usuarioForm.dirty && this.usuarioForm.valid) {
      this.usuarioForm.get('endereco.logradouro')?.enable();
      this.usuarioForm.get('endereco.bairro')?.enable();
      this.usuarioForm.get('endereco.cep')?.enable();
      this.usuarioForm.get('endereco.cidade')?.enable();
      this.usuarioForm.get('endereco.estado')?.enable();
      this.cliente = Object.assign({}, this.cliente, this.usuarioForm.value);

      if (this.editar == false) {
        this.clienteService.criarCliente(this.cliente!).then((value) => {
          this.router.navigate(['/cliente/']);
        })
          .catch(erro => this.openDialog("Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
      }

      if (this.editar) {
        this.clienteService.atualizarCliente(this.cliente!).then((value) => {
          this.router.navigate(['/cliente/']);
        })
          .catch(erro => this.openDialog("Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
      }

      this.usuarioForm.get('endereco.logradouro')?.disable();
      this.usuarioForm.get('endereco.bairro')?.disable();
      this.usuarioForm.get('endereco.cep')?.disable();
      this.usuarioForm.get('endereco.cidade')?.disable();
      this.usuarioForm.get('endereco.estado')?.disable();
      this.store.reset('cliente');
    }
    else if (!this.usuarioForm.dirty && this.editar) {
      this.openDialog("Não houve mudança nos dados por favor verifique!", DialogType.Aviso);
    }
  }

  cancelar() {
    this.store.reset('cliente');
    this.router.navigate(['/cliente/']);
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
