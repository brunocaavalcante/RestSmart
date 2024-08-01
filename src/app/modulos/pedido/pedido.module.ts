import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PedidoAppComponent } from './pedido.app.component';
import { PedidoRoutingModule } from './pedido.route';
import { NovoPedidoComponent } from './novo-pedido/novo-pedido.component';
import { BaseModule } from 'src/app/core/modulos/base.module';
import { AngularMaterialModule } from 'src/app/core/modulos/angular-material.module';
import { ProdutoModule } from '../produto/produto.module';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';
import { ListaPedidosComponent } from './lista-pedidos/lista-pedidos.component';
import { DetalhePedidoComponent } from './detalhe-pedido/detalhe-pedido.component';
import { ClienteNovoPedidoComponent } from './cliente/cliente-novo-pedido/cliente-novo-pedido.component';
import { ClienteInfoPedidoComponent } from './cliente/cliente-info-pedido/cliente-info-pedido.component';
import { ClienteDetalhePedidoComponent } from './cliente/cliente-detalhe-pedido/cliente-detalhe-pedido.component';
import { ResumoPedidoComponent } from './cliente/resumo-pedido/resumo-pedido.component';
import { PedidosPendentesClienteComponent } from './pedidos-pendentes-cliente/pedidos-pendentes-cliente.component';
import { StepClienteComponent } from './novo-pedido/steps/step-cliente/step-cliente.component';
import { StepResumoComponent } from './novo-pedido/steps/step-resumo/step-resumo.component';

@NgModule({
  declarations: [PedidoAppComponent, NovoPedidoComponent, ListaPedidosComponent, DetalhePedidoComponent, ClienteNovoPedidoComponent, ClienteInfoPedidoComponent, ClienteDetalhePedidoComponent, ResumoPedidoComponent, PedidosPendentesClienteComponent, StepClienteComponent, StepResumoComponent],
  imports: [
    CommonModule,
    PedidoRoutingModule,
    BaseModule,
    AngularMaterialModule,
    ProdutoModule,
    NgxMaskDirective,
    NgxMaskPipe,
  ]
})
export class PedidoModule { }
