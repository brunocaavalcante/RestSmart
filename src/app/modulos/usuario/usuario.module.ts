import { NgModule } from '@angular/core';
import { UsuarioAppComponent } from './usuario.app.component';
import { UsuarioRoutingModule } from './usuario.route';
import { LoginComponent } from './login/login.component';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { BaseModule } from 'src/app/core/modulos/base.module';
import { CadastroUsuarioComponent } from './cadastro-usuario/cadastro-usuario.component';



@NgModule({
  declarations: [
    UsuarioAppComponent,
    CadastroUsuarioComponent,
    LoginComponent
  ],
  imports: [
    UsuarioRoutingModule,
    NgxMaskDirective,
    NgxMaskPipe,
    BaseModule
  ],
  providers: [provideNgxMask()]
})
export class UsuarioModule { }
