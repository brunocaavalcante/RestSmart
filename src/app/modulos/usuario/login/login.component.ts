import { Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { emailValidator, senhaValidator } from 'src/app/core/validations/ultils.validation';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent extends BaseComponent implements OnInit {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  loginForm!: FormGroup;

  constructor(router: Router, private fb: FormBuilder) {
    super(router);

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

  }
}
