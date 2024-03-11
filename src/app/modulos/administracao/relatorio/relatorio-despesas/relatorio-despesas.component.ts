import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Color, ScaleType } from '@swimlane/ngx-charts';
import { BaseComponent } from 'src/app/core/components/base.component';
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

  vendas: any[] = Array.from({ length: 13 }, (_, index) => ({
    mes: this.meses[index],
    valor: 0
  }));

  vendasPagas: any[] = Array.from({ length: 13 }, (_, index) => ({
    mes: this.meses[index],
    valor: 0
  }));

  despesas: any[] = Array.from({ length: 13 }, (_, index) => ({
    mes: this.meses[index],
    valor: 0
  }));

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

  colorScheme: Color = {
    domain: ['#7a2a2a', '#5AA454', '#03a9f4'],
    name: '',
    selectable: false,
    group: ScaleType.Linear
  };

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private service: PedidoService, private despesaService: DespesaService) {
    super(route, store, dialog);
    Object.assign(this, this.multi);
  }

  ngOnInit(): void {
    this.ano = new Date().getFullYear();
    this.multi = [];
    this.obterVendasAno();
    this.obterDespesasAno();
    this.preencherSelectAno();
  }

  preencherSelectAno() {
    this.anos = [];
    for (var i = 2023; i <= this.ano; i++) {
      this.anos.push(i);
    }
  }

  obterVendasAno() {
    this.store.getData('pedidos-ano-' + this.ano).subscribe(x => {
      if (x) {
        this.carregaVendas(x);
        this.carregaVendasPagas(x);
      } else {
        this.service.obterPedidosPorData(new Date(this.ano, 0, 1), new Date(this.ano, 11, 31))
          .subscribe(x => this.store.setData('pedidos-ano-' + this.ano, x));
      }
    })
  }

  obterDespesasAno() {
    this.store.getData('despesas-ano-' + this.ano).subscribe(x => {
      if (x) {
        this.carregaDespesas(x);
      } else {
        this.despesaService.obterDespesasPorData(new Date(this.ano, 0, 1), new Date(this.ano, 11, 31))
          .subscribe(x => this.store.setData('despesas-ano-' + this.ano, x));
      }
    })
  }

  carregaVendas(lista: any) {
    lista.forEach((x: any) => {
      var mes = timeStampToDate(x.dataCadastro).split('-');

      switch (mes[1]) {
        case '01': { this.vendas[1].mes = this.meses[1]; this.vendas[1].valor += x.valorTotal; break; }
        case '02': { this.vendas[2].mes = this.meses[2]; this.vendas[2].valor += x.valorTotal; break; }
        case '03': { this.vendas[3].mes = this.meses[3]; this.vendas[3].valor += x.valorTotal; break; }
        case '04': { this.vendas[4].mes = this.meses[4]; this.vendas[4].valor += x.valorTotal; break; }
        case '05': { this.vendas[5].mes = this.meses[5]; this.vendas[5].valor += x.valorTotal; break; }
        case '06': { this.vendas[6].mes = this.meses[6]; this.vendas[6].valor += x.valorTotal; break; }
        case '07': { this.vendas[7].mes = this.meses[7]; this.vendas[7].valor += x.valorTotal; break; }
        case '08': { this.vendas[8].mes = this.meses[8]; this.vendas[8].valor += x.valorTotal; break; }
        case '09': { this.vendas[9].mes = this.meses[9]; this.vendas[9].valor += x.valorTotal; break; }
        case '10': { this.vendas[10].mes = this.meses[10]; this.vendas[10].valor += x.valorTotal; break; }
        case '11': { this.vendas[11].mes = this.meses[11]; this.vendas[11].valor += x.valorTotal; break; }
        case '12': { this.vendas[12].mes = this.meses[12]; this.vendas[12].valor += x.valorTotal; break; }
      }
    });
    this.carregarGrafico();
  }

  carregaVendasPagas(lista: any) {
    lista = lista.filter((x: any) => x.status == "Pago");

    lista.forEach((x: any) => {
      var mes = timeStampToDate(x.dataCadastro).split('-');

      switch (mes[1]) {
        case '01': { this.vendasPagas[1].mes = this.meses[1]; this.vendasPagas[1].valor += x.valorTotal; break; }
        case '02': { this.vendasPagas[2].mes = this.meses[2]; this.vendasPagas[2].valor += x.valorTotal; break; }
        case '03': { this.vendasPagas[3].mes = this.meses[3]; this.vendasPagas[3].valor += x.valorTotal; break; }
        case '04': { this.vendasPagas[4].mes = this.meses[4]; this.vendasPagas[4].valor += x.valorTotal; break; }
        case '05': { this.vendasPagas[5].mes = this.meses[5]; this.vendasPagas[5].valor += x.valorTotal; break; }
        case '06': { this.vendasPagas[6].mes = this.meses[6]; this.vendasPagas[6].valor += x.valorTotal; break; }
        case '07': { this.vendasPagas[7].mes = this.meses[7]; this.vendasPagas[7].valor += x.valorTotal; break; }
        case '08': { this.vendasPagas[8].mes = this.meses[8]; this.vendasPagas[8].valor += x.valorTotal; break; }
        case '09': { this.vendasPagas[9].mes = this.meses[9]; this.vendasPagas[9].valor += x.valorTotal; break; }
        case '10': { this.vendasPagas[10].mes = this.meses[10]; this.vendasPagas[10].valor += x.valorTotal; break; }
        case '11': { this.vendasPagas[11].mes = this.meses[11]; this.vendasPagas[11].valor += x.valorTotal; break; }
        case '12': { this.vendasPagas[12].mes = this.meses[12]; this.vendasPagas[12].valor += x.valorTotal; break; }
      }
    });
    this.carregarGrafico();
  }

  carregaDespesas(lista: any) {
    lista.forEach((x: any) => {
      var mes = timeStampToDate(x.dataCadastro).split('-');

      switch (mes[1]) {
        case '01': { this.despesas[1].mes = this.meses[1]; this.despesas[1].valor += x.valorTotal; break; }
        case '02': { this.despesas[2].mes = this.meses[2]; this.despesas[2].valor += x.valorTotal; break; }
        case '03': { this.despesas[3].mes = this.meses[3]; this.despesas[3].valor += x.valorTotal; break; }
        case '04': { this.despesas[4].mes = this.meses[4]; this.despesas[4].valor += x.valorTotal; break; }
        case '05': { this.despesas[5].mes = this.meses[5]; this.despesas[5].valor += x.valorTotal; break; }
        case '06': { this.despesas[6].mes = this.meses[6]; this.despesas[6].valor += x.valorTotal; break; }
        case '07': { this.despesas[7].mes = this.meses[7]; this.despesas[7].valor += x.valorTotal; break; }
        case '08': { this.despesas[8].mes = this.meses[8]; this.despesas[8].valor += x.valorTotal; break; }
        case '09': { this.despesas[9].mes = this.meses[9]; this.despesas[9].valor += x.valorTotal; break; }
        case '10': { this.despesas[10].mes = this.meses[10]; this.despesas[10].valor += x.valorTotal; break; }
        case '11': { this.despesas[11].mes = this.meses[11]; this.despesas[11].valor += x.valorTotal; break; }
        case '12': { this.despesas[12].mes = this.meses[12]; this.despesas[12].valor += x.valorTotal; break; }
      }
    });
    this.carregarGrafico();
  }

  carregarGrafico() {
    this.multi = [];
    this.meses.forEach((x, i) => {
      if (x) {
        var item = {
          "name": x,
          "series": [
            {
              "name": "Despesa",
              "value": this.despesas[i].valor || 0
            },
            {
              "name": "Venda",
              "value": this.vendas[i].valor || 0
            },
            {
              "name": "Vendas Pagas",
              "value": this.vendasPagas[i].valor || 0
            },
          ]
        };

        this.multi.push(item);
      }
    });
  }

  changeAno(event: any) {
    this.ano = event.target.value;
    this.vendas = Array.from({ length: 13 }, (_, index) => ({
      mes: this.meses[index],
      valor: 0
    }));

    this.vendasPagas = Array.from({ length: 13 }, (_, index) => ({
      mes: this.meses[index],
      valor: 0
    }));

    this.despesas = Array.from({ length: 13 }, (_, index) => ({
      mes: this.meses[index],
      valor: 0
    }));
    this.multi = [];
    this.obterVendasAno();
    this.obterDespesasAno();
  }

}
