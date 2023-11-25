import { NgModule } from '@angular/core';
import { RelatorioRoutingModule } from './relatorio.route';
import { RelatorioAppComponent } from './ralatorio.app.component';
import { HomeRelatorioComponent } from './home-relatorio/home-relatorio.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { FormsModule } from '@angular/forms';
import { RelatorioDespesasComponent } from './relatorio-despesas/relatorio-despesas.component';



@NgModule({
  declarations: [
    RelatorioAppComponent,
    HomeRelatorioComponent,
    RelatorioDespesasComponent
  ],
  imports: [
    RelatorioRoutingModule,
    FormsModule,
    NgxChartsModule,
  ]
})
export class RelatorioModule { }
