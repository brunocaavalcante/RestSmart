import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PedidoAppComponent } from './pedido.app.component';
import { PedidoRoutingModule } from './pedido.route';

@NgModule({
  declarations: [PedidoAppComponent],
  imports: [
    CommonModule,
    PedidoRoutingModule
  ]
})
export class PedidoModule { }
