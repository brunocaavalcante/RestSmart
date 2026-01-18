import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { DespesaService } from 'src/app/core/services/despesa.service';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { RelatorioResumoMesService } from 'src/app/core/services/relatorio-resumo-mes.services';

interface DadosMes {
  venda: number;
  vendaPaga: number;
  vendaNaoPaga: number;
  despesa: number;
  saldo: number;
}

@Component({
  selector: 'app-relatorio-resumo-mensal',
  standalone: false,
  templateUrl: './relatorio-resumo-mensal.component.html',
  styleUrl: './relatorio-resumo-mensal.component.css'
})
export class RelatorioResumoMensalComponent implements OnInit {
  dados: DadosMes = { venda: 0, vendaPaga: 0, vendaNaoPaga: 0, despesa: 0, saldo: 0 };
  carregando = false;
  dataUltimaAtualizacao?: Date;

  constructor(
    private pedidoService: PedidoService,
    private despesaService: DespesaService,
    private spinner: NgxSpinnerService,
    private relatorioService: RelatorioResumoMesService
  ) { }

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando = true;
    const hoje = new Date();

    this.relatorioService.obterPorMesAno(hoje.getFullYear(), hoje.getMonth() + 1)
      .subscribe(cache => {
        if (cache) {
          this.dados = {
            venda: cache.valorVenda || 0,
            vendaPaga: cache.valorVendaPaga || 0,
            vendaNaoPaga: (cache.valorVenda || 0) - (cache.valorVendaPaga || 0),
            despesa: cache.valorDespesa || 0,
            saldo: (cache.valorVendaPaga || 0) - (cache.valorDespesa || 0)
          };
          this.dataUltimaAtualizacao = cache.dataUltimaAtualizacao;
        } else {
          this.calcularEsalvar();
        }
        this.carregando = false;
      });
  }

  atualizar(): void {
    this.calcularEsalvar();
  }

  private calcularEsalvar(): void {
    this.spinner.show();
    this.dados = { venda: 0, vendaPaga: 0, vendaNaoPaga: 0, despesa: 0, saldo: 0 };
    const { dataInicio, dataFim } = this.obterPeriodoMesAtual();

    this.pedidoService.obterPedidosPorData(dataInicio, dataFim).subscribe(pedidos => {
      this.dados.venda = 0;
      this.dados.vendaPaga = 0;
      this.dados.vendaNaoPaga = 0;

      pedidos.forEach(p => {
        this.dados.venda += p.valorTotal;
        if (p.status === 'Pago') this.dados.vendaPaga += p.valorTotal;
      });
    });

    this.despesaService.obterDespesasPorData(dataInicio, dataFim).subscribe(despesas => {
      this.dados.despesa = 0;
      despesas.forEach(d => this.dados.despesa += d.valorTotal);
      this.dados.saldo = this.dados.vendaPaga - this.dados.despesa;
    });

    setTimeout(() => {
      this.relatorioService.salvar({
        ano: dataInicio.getFullYear(),
        mes: dataInicio.getMonth() + 1,
        valorVenda: this.dados.venda,
        valorVendaPaga: this.dados.vendaPaga,
        valorDespesa: this.dados.despesa
      }).then(() => {
        this.dataUltimaAtualizacao = new Date();
        this.spinner.hide();
      });
    }, 60000);
  }

  private obterPeriodoMesAtual(): { dataInicio: Date; dataFim: Date } {
    const hoje = new Date();
    const dataInicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    dataInicio.setHours(0, 0, 0, 0);

    const dataFim = new Date(hoje);
    dataFim.setHours(23, 59, 59, 999);

    return { dataInicio, dataFim };
  }
}
