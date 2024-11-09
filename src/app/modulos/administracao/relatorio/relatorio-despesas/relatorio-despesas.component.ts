import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Color, ScaleType } from '@swimlane/ngx-charts';
import { NgxSpinnerService } from 'ngx-spinner';
import { firstValueFrom } from 'rxjs';
import { BaseComponent } from 'src/app/core/components/base.component';
import { RelatorioDespesaModel } from 'src/app/core/models/relatorio/relatorio.model';
import { AdmService } from 'src/app/core/services/adm.service';
import { DespesaService } from 'src/app/core/services/despesa.service';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { timeStampToDate } from 'src/app/core/ultils/ultils';

@Component({
  selector: 'app-relatorio-despesas',
  templateUrl: './relatorio-despesas.component.html',
  styleUrls: ['./relatorio-despesas.component.css']
})
export class RelatorioDespesasComponent extends BaseComponent implements OnInit {
  meses = ["", "Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  listaReport1: RelatorioDespesaModel[] = [];
  multi!: any[];
  view: [number, number] = [1200, 400];
  ano: number = 0;
  anos: any[] = [];
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = true;
  showLegend: boolean = true;
  showXAxisLabel: boolean = true;
  xAxisLabel: string = 'Meses';
  showYAxisLabel: boolean = true;
  yAxisLabel: string = 'Valor';
  legendTitle: string = '';
  mesRtp: number = new Date().getMonth() + 1;
  tiposDespesas: any[] = [];
  despesaAno: any[] = [];

  colorScheme: Color = {
    domain: ['#7a2a2a', '#5AA454', '#03a9f4'],
    name: '',
    selectable: false,
    group: ScaleType.Linear
  };

  constructor(route: Router, store: LocalStore, dialog: MatDialog,
    private service: PedidoService,
    private relatorioService: AdmService,
    private spinner: NgxSpinnerService,
    private despesaService: DespesaService) {
    super(route, store, dialog);
    Object.assign(this, this.multi);
  }

  ngOnInit(): void {
    this.ano = new Date().getFullYear();
    this.multi = [];
    this.obterTipoDespesa();
    this.preencherSelectAno();

    this.store.getData(`report1-${this.ano}`).subscribe(x => {
      if (x) {
        this.listaReport1 = x;
        this.carregarGrafico();
      }
      else { this.carregarRelatorio1(); }
    });
  }

  preencherSelectAno() {
    this.anos = [];
    for (let i = 2023; i <= this.ano; i++) {
      this.anos.push(i);
    }
  }

  async carregarRelatorio1() {
    this.spinner.show();
    try {
      const x: RelatorioDespesaModel[] = await this.relatorioService.obterDadosRelatorioDespesaReceita(this.ano);
      let itensParaInserir: RelatorioDespesaModel[] = [];

      const mesAtual = new Date().getMonth() + 1;
      let existe = false;

      for (let mes = 1; mes <= 12; mes++) {
        existe = !!x.find(v => v.mes === mes && v.ano === this.ano);

        if (!existe && mes + 1 < mesAtual) {
          const listaVenda = await firstValueFrom(this.service.obterPedidosPorMes(this.ano, mes));
          const listaDespesa = await firstValueFrom(this.despesaService.obterDespesaPorMes(this.ano, mes));
          const itemMes = this.relatorioService.carregaDespesaReceitaMes(listaVenda, listaDespesa, mes, this.ano);
          itensParaInserir.push(itemMes);
        }
        else if (mes === mesAtual || mes + 1 === mesAtual) {
          const listaVenda = await firstValueFrom(this.service.obterPedidosPorMes(this.ano, mes));
          const listaDespesa = await firstValueFrom(this.despesaService.obterDespesaPorMes(this.ano, mes));
          const itemMes = this.relatorioService.carregaDespesaReceitaMes(listaVenda, listaDespesa, mes, this.ano);
          itensParaInserir.push(itemMes);
        }
      }

      for (let item of itensParaInserir) {
        if (!existe && !(item.mes! === mesAtual || item.mes! + 1 === mesAtual)) {
          await this.relatorioService.inserirRelatorioDespesaReceita(item);
        }
      }

      this.listaReport1 = [...x, ...itensParaInserir];
      this.store.setData(`report1-${this.ano}`, this.listaReport1);
      this.carregarGrafico();
    } catch (error) {
      console.error('Erro ao carregar o relatório:', error);
    } finally {
      this.spinner.hide();
    }
  }

  carregarGrafico() {
    this.multi = [];
    this.meses.forEach((mes, index) => {
      if (mes) {
        const data = this.listaReport1.find(report => report.mes === index);
        const item = {
          name: mes,
          series: [
            { name: "Despesa", value: data?.valorDespesa || 0 },
            { name: "Venda", value: data?.valorVenda || 0 },
            { name: "Vendas Pagas", value: data?.valorVendaPaga || 0 }
          ]
        };
        this.multi.push(item);
      }
    });
  }

  obterTipoDespesa() {
    this.despesaService.obterTodosTipoDespesas().subscribe(x => this.tiposDespesas = x);
  }

  changeMesTipoDespesa(op: any) {
    if (op == "ant" && this.mesRtp > 1) this.mesRtp--;
    if (op == "prox" && this.mesRtp < 12) this.mesRtp++;
    this.carregarGraficoTipoDespesa();
  }

  carregarGraficoTipoDespesa() {
    const despesasMes = this.despesaAno.filter((x: any) => {
      const dataCadastro = timeStampToDate(x.dataCadastro);
      const mesCadastro = parseInt(dataCadastro.split('-')[1]);
      return mesCadastro === this.mesRtp;
    });

    this.tiposDespesas.forEach(tipoDespesa => {
      const despesasDoTipo = despesasMes.filter((despesa: any) => despesa.tipoDespesa.id === tipoDespesa.id);
      tipoDespesa.valorTotal = despesasDoTipo.reduce((total: number, despesa: any) => total + despesa.valorTotal, 0);
    });

    this.tiposDespesas.sort((a, b) => b.valorTotal - a.valorTotal);
  }

  async changeAno(event: any) {
    this.ano = event.target.value;
    await this.carregarRelatorio1();
  }
}
