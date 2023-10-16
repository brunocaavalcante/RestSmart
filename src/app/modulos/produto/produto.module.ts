import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProdutoAppComponent } from './produto.app.component';
import { ProdutoRoutingModule } from './produto.route';
import { NovoProdutoComponent } from './novo-produto/novo-produto.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';
import { AngularMaterialModule } from 'src/app/core/modulos/angular-material.module';
import { NovaCategoriaProdutoComponent } from './nova-categoria-produto/nova-categoria-produto.component';
import { ListaProdutosComponent } from './lista-produtos/lista-produtos.component';
import { BaseModule } from 'src/app/core/modulos/base.module';
import { DetalheProdutoComponent } from './detalhe-produto/detalhe-produto.component';

@NgModule({
  declarations: [ProdutoAppComponent, NovoProdutoComponent, NovaCategoriaProdutoComponent, ListaProdutosComponent, DetalheProdutoComponent],
  imports: [
    CommonModule,
    ProdutoRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    NgxMaskDirective,
    NgxMaskPipe,
    AngularMaterialModule,
    BaseModule
  ],
  exports: [ListaProdutosComponent]
})
export class ProdutoModule { }
