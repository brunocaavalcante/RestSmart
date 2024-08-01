import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdministracaoAppComponent } from './administracao.app.component';
import { AdministracaoRoutingModule } from './administracao.route';
import { MenuAdmComponent } from './menu-adm/menu-adm.component';
import { AngularMaterialModule } from 'src/app/core/modulos/angular-material.module';
import { ListaFuncionariosComponent } from './funcionario/lista-funcionarios/lista-funcionarios.component';
import { NovoFuncionarioComponent } from './funcionario/novo-funcionario/novo-funcionario.component';
import { DetalheFuncionarioComponent } from './funcionario/detalhe-funcionario/detalhe-funcionario.component';
import { BaseModule } from 'src/app/core/modulos/base.module';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';
import { GerenciaCargoComponent } from './funcionario/gerencia-cargo/gerencia-cargo.component';
import { WhatsAppComponent } from './whats-app/whats-app.component';

@NgModule({
  declarations: [AdministracaoAppComponent, MenuAdmComponent, ListaFuncionariosComponent, NovoFuncionarioComponent, DetalheFuncionarioComponent, GerenciaCargoComponent, WhatsAppComponent],
  imports: [
    CommonModule,
    AdministracaoRoutingModule,
    AngularMaterialModule,
    BaseModule,
    NgxMaskDirective,
    NgxMaskPipe,
  ]
})
export class AdministracaoModule { }
