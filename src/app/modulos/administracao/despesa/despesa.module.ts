import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AngularMaterialModule } from 'src/app/core/modulos/angular-material.module';
import { BaseModule } from 'src/app/core/modulos/base.module';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';
import { DespesaRoutingModule } from './despesa.route';
import { DespesaAppComponent } from './despesa.app.component';
import { ListaDespesasComponent } from './lista-despesas/lista-despesas.component';
import { NovaDespesaComponent } from './nova-despesa/nova-despesa.component';
import { TipoDespesaComponent } from './tipo-despesa/tipo-despesa.component';
import { DetalheDespesaComponent } from './detalhe-despesa/detalhe-despesa.component';



@NgModule({
  declarations: [
    DespesaAppComponent,
    ListaDespesasComponent,
    NovaDespesaComponent,
    TipoDespesaComponent,
    DetalheDespesaComponent
  ],
  imports: [
    AngularMaterialModule,
    NgxMaskDirective,
    NgxMaskPipe,
    DespesaRoutingModule,
    BaseModule
  ]
})
export class DespesaModule { }
