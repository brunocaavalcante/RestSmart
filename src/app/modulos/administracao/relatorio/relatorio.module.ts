import { NgModule } from '@angular/core';
import { RelatorioRoutingModule } from './relatorio.route';
import { RelatorioAppComponent } from './ralatorio.app.component';
import { HomeRelatorioComponent } from './home-relatorio/home-relatorio.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { FormsModule } from '@angular/forms';
import { RelatorioDespesasComponent } from './relatorio-despesas/relatorio-despesas.component';
import { RelatorioFiadosComponent } from './relatorio-fiados/relatorio-fiados.component';
import { BaseModule } from 'src/app/core/modulos/base.module';
import { AngularMaterialModule } from 'src/app/core/modulos/angular-material.module';



@NgModule({
  declarations: [
    RelatorioAppComponent,
    HomeRelatorioComponent,
    RelatorioDespesasComponent,
    RelatorioFiadosComponent
  ],
  imports: [
    RelatorioRoutingModule,
    FormsModule,
    NgxChartsModule,
    AngularMaterialModule,
    BaseModule
  ]
})
export class RelatorioModule { }
