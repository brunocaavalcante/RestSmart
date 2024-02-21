import { NgModule } from '@angular/core';
import { UsuarioAppComponent } from './usuario.app.component';
import { UsuarioRoutingModule } from './usuario.route';
import { LoginComponent } from './login/login.component';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { BaseModule } from 'src/app/core/modulos/base.module';
import { CadastroUsuarioComponent } from './cadastro-usuario/cadastro-usuario.component';
import { ListaUsuariosComponent } from './lista-usuarios/lista-usuarios.component';
import { AngularMaterialModule } from 'src/app/core/modulos/angular-material.module';
import { MeuPerfilComponent } from './meu-perfil/meu-perfil.component';
import { NotificacoesComponent } from './notificacoes/notificacoes.component';

@NgModule({
  declarations: [
    UsuarioAppComponent,
    CadastroUsuarioComponent,
    LoginComponent,
    ListaUsuariosComponent,
    MeuPerfilComponent,
    NotificacoesComponent
  ],
  imports: [
    UsuarioRoutingModule,
    NgxMaskDirective,
    NgxMaskPipe,
    BaseModule,
    AngularMaterialModule
  ],
  providers: [provideNgxMask()]
})
export class UsuarioModule { }
