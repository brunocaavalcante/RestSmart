import { NgModule } from '@angular/core';
import { PedidoSobDemandaAppComponent } from './pedido-sob-demanda.app.component';
import { PedidoSobDemandaRoutingModule } from './pedido-sob-demanda.route';
import { BaseModule } from 'src/app/core/modulos/base.module';
import { HomeComponent } from './home/home.component';
import { CadastroComponent } from './cadastro/cadastro.component';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';

@NgModule({
  declarations: [
    PedidoSobDemandaAppComponent,
    HomeComponent,
    CadastroComponent
  ],
  imports: [
    BaseModule,
    PedidoSobDemandaRoutingModule,
    NgxMaskDirective,
    NgxMaskPipe,
  ]
})
export class PedidoSobDemandaModule { }
