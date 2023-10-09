import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NavegacaoModule } from './modulos/navegacao/navegacao.module';
import { AngularMaterialModule } from './core/modulos/angular-material.module';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { provideEnvironmentNgxMask } from 'ngx-mask';
import { EnderecoService } from './core/services/endereco.service';
import { HttpClientModule } from '@angular/common/http';
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireAuthModule } from '@angular/fire/compat/auth';
import { AngularFireStorageModule } from '@angular/fire/compat/storage';
import { environment } from 'src/environments/environment';
import { UsuarioService } from './core/services/usuario.service';
import { LocalStore } from './core/stores/local.store';
import { ClienteService } from './core/services/cliente.service';
import { DialogAvisoComponent } from './core/components/dialogs/dialog-aviso/dialog-aviso.component';
import { DialogConfirmComponent } from './core/components/dialogs/dialog-confirm/dialog-confirm.component';
import { DialogCustomComponent } from './core/components/dialogs/dialog-custom/dialog-custom.component';
import { ProdutoService } from './core/services/produto.service';

@NgModule({
  declarations: [
    AppComponent,
    DialogAvisoComponent,
    DialogConfirmComponent,
    DialogCustomComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    NavegacaoModule,
    AngularMaterialModule,
    BrowserAnimationsModule,
    AngularFireModule.initializeApp(environment.firebase),
    AngularFireAuthModule,
    AngularFireStorageModule
  ],
  providers: [
    EnderecoService, UsuarioService, LocalStore, ClienteService,
    ProdutoService, provideEnvironmentNgxMask()
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
