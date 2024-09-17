import { NgModule } from '@angular/core';
import { RelatorioRoutingModule } from './relatorio.route';
import { RelatorioAppComponent } from './ralatorio.app.component';
import { HomeRelatorioComponent } from './home-relatorio/home-relatorio.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { FormsModule } from '@angular/forms';
import { RelatorioDespesasComponent } from './relatorio-despesas/relatorio-despesas.component';
import { RelatorioFiadosComponent } from './relatorio-fiados/relatorio-fiados.component';
import { BaseModule } from 'src/app/core/modulos/base.module';
import { RelatorioProdutoComponent } from './relatorio-produto/relatorio-produto.component';

@NgModule({
  declarations: [
    RelatorioAppComponent,
    HomeRelatorioComponent,
    RelatorioDespesasComponent,
    RelatorioFiadosComponent,
    RelatorioProdutoComponent
  ],
  imports: [
    RelatorioRoutingModule,
    FormsModule,
    NgxChartsModule,
    BaseModule
  ]
})
export class RelatorioModule { }
