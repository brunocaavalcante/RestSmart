import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClienteAppComponent } from './cliente.app.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';
import { ClienteRoutingModule } from './cliente.route';
import { ListaClientesComponent } from './lista-clientes/lista-clientes.component';
import { BaseModule } from 'src/app/core/modulos/base.module';
import { AngularMaterialModule } from 'src/app/core/modulos/angular-material.module';
import { NovoClienteComponent } from './novo-cliente/novo-cliente.component';
import { DetalheClienteComponent } from './detalhe-cliente/detalhe-cliente.component';
@NgModule({
  declarations: [
    ClienteAppComponent,
    ListaClientesComponent,
    NovoClienteComponent,
    DetalheClienteComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgxMaskDirective,
    NgxMaskPipe,
    ClienteRoutingModule,
    AngularMaterialModule,
    BaseModule
  ]
})
export class ClienteModule { }
