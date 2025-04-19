import { Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { UsuarioService } from 'src/app/core/services/usuario.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { emailValidator, senhaValidator } from 'src/app/core/validations/ultils.validation';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent extends BaseComponent implements OnInit {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  loginForm!: FormGroup;

  constructor(router: Router, private fb: FormBuilder, private service: UsuarioService, store: LocalStore, dialog: MatDialog, private spinner: NgxSpinnerService) {
    super(router, store, dialog);

    this.validationMessages = {
      email: {
        required: 'Informe o email',
        emailInvalido: 'Email no formato inválido'
      },
      senha: {
        required: 'Informe a senha',
        senhaInvalida: 'A senha deve conter pelo menos um caractere especial, uma letra, um número e deve ter entre 6 e 8 caracteres.'
      }
    }
    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngOnInit() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, emailValidator]],
      senha: ['', [Validators.required, senhaValidator]]
    });
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.loginForm)
  }

  login() {
    this.spinner.show();
    if (this.loginForm.dirty && this.loginForm.valid) {
      try {
        const email = this.loginForm.get('email')?.value;
        const senha = this.loginForm.get('senha')?.value;
        this.service.login(email, senha).then(result => {
          if (result.user) {
            this.service.obterUsuario(result.user.uid).subscribe(data => {
              this.store.setData('user', data);
              this.router.navigate(['/']);
            });

          } else {
            this.openDialog('Atenção', 'Falha ao fazer login, tente novamente!', DialogType.Aviso);
          }
          this.spinner.hide();
        });
      } catch (error) {
        this.spinner.hide();
        console.error('Erro ao fazer login:', error);
        this.openDialog('Atenção', 'Erro ao fazer login, tente noavamente!', DialogType.Erro);
      }
    }
  }
}
