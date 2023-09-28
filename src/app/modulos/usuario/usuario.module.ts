import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UsuarioAppComponent } from './usuario.app.component';
import { UsuarioRoutingModule } from './usuario.route';
import { CadastroUsuarioComponent } from './cadastro-usuario/cadastro-usuario.component';
import { LoginComponent } from './login/login.component';



@NgModule({
  declarations: [
    UsuarioAppComponent,
    CadastroUsuarioComponent,
    LoginComponent
  ],
  imports: [
    CommonModule,
    UsuarioRoutingModule
  ]
})
export class UsuarioModule { }
