import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProdutoAppComponent } from './produto.app.component';
import { ProdutoRoutingModule } from './produto.route';



@NgModule({
  declarations: [ProdutoAppComponent],
  imports: [
    CommonModule,
    ProdutoRoutingModule
  ]
})
export class ProdutoModule { }
