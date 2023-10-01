import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UsuarioAppComponent } from './usuario.app.component';
import { UsuarioRoutingModule } from './usuario.route';
import { CadastroUsuarioComponent } from './cadastro-usuario/cadastro-usuario.component';
import { LoginComponent } from './login/login.component';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';



@NgModule({
  declarations: [
    UsuarioAppComponent,
    CadastroUsuarioComponent,
    LoginComponent
  ],
  imports: [
    CommonModule,
    UsuarioRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    NgxMaskDirective,
    NgxMaskPipe
  ],
  providers: [provideNgxMask()]
})
export class UsuarioModule { }
