import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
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
import { NgxSpinnerModule } from "ngx-spinner";
import { UsuarioGuard } from './core/services/guards/usuario.guard';
import { FuncionarioService } from './core/services/funcionario.service';
import { PedidoService } from './core/services/pedido.service';
import { DespesaService } from './core/services/despesa.service';
import { PrintService } from './core/services/print.service';
import { NotificacaoService } from './core/services/notificacoes.service';
import { GeocodingService } from './core/services/geocoding.service';
import { AdmService } from './core/services/adm.service';
import { WhatsappAuthService } from './core/services/whatsapp.service';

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
    AngularFireStorageModule,
    BrowserAnimationsModule,
    NgxSpinnerModule,
  ],
  providers: [
    UsuarioGuard, FuncionarioService, PedidoService, DespesaService, NotificacaoService, AdmService,
    EnderecoService, UsuarioService, LocalStore, ClienteService, PrintService, GeocodingService,
    WhatsappAuthService, ProdutoService, provideEnvironmentNgxMask()
  ],
  bootstrap: [AppComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AppModule { }
