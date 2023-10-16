import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PedidoAppComponent } from './pedido.app.component';
import { PedidoRoutingModule } from './pedido.route';
import { NovoPedidoComponent } from './novo-pedido/novo-pedido.component';
import { BaseModule } from 'src/app/core/modulos/base.module';
import { AngularMaterialModule } from 'src/app/core/modulos/angular-material.module';
import { ProdutoModule } from '../produto/produto.module';

@NgModule({
  declarations: [PedidoAppComponent, NovoPedidoComponent],
  imports: [
    CommonModule,
    PedidoRoutingModule,
    BaseModule,
    AngularMaterialModule,
    ProdutoModule
  ]
})
export class PedidoModule { }
