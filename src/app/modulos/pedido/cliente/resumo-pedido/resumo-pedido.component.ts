import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { StatusPedidoModel } from 'src/app/core/models/pedido.model';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { GeocodingService } from 'src/app/core/services/geocoding.service';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { incluirHoraDate, obterData } from 'src/app/core/ultils/ultils';

@Component({
  selector: 'app-resumo-pedido',
  templateUrl: './resumo-pedido.component.html',
  styleUrls: ['./resumo-pedido.component.css']
})
export class ResumoPedidoComponent extends BaseComponent implements OnInit {
  pedido!: any;
  enderecoCliente!: any;
  enderecoRestaurante: string = 'rua josé ramos fernandes, 635';

  constructor(route: Router, store: LocalStore, dialog: MatDialog,
    private service: PedidoService,
    private geoService: GeocodingService,
    private clienteService: ClienteService) {
    super(route, store, dialog);
  }

  ngOnInit(): void {
    this.obterPedido();
  }

  obterPedido() {
    this.store.getData('pedido-cliente').subscribe(x => {
      if (x) {
        this.pedido = x;
        /*if (this.pedido.cliente.endereco.logradouro)
          this.calcularDistancia(this.pedido.cliente.endereco.logradouro);*/
      } else {
        this.redirecionarPara('/pedido/novo/');
      }
    });
  }
  calcularDistancia(endereco: string): void {
    console.log(endereco, this.enderecoRestaurante);
    this.geoService.geocodeAddress(endereco).subscribe((coord1: any) => {
      this.geoService.geocodeAddress(this.enderecoRestaurante).subscribe((coord2) => {
        this.geoService.calculateDistance(coord1, coord2).subscribe((dist) => {
          console.log(dist);
        });
      });
    });
  }

  calulaTotalPedido() {
    this.pedido.valorTotal = 0;

    if (this.pedido.produtos) {
      this.pedido.produtos.forEach((item: any) => {
        this.pedido.valorTotal += item.valorVenda * item.qtd;
      });
    }
    this.pedido.valorTotal = this.pedido.valorTotal - (this.pedido.desconto ?? 0);
    this.pedido.valorTotal = this.pedido.valorTotal + (this.pedido.acrescimo ?? 0);
    return this.pedido.valorTotal;
  }

  salvar() {
    if (this.pedido) {
      this.pedido.dataCadastro = incluirHoraDate(obterData());
      this.pedido.status = StatusPedidoModel.novo;
      this.pedido.pedidoApp = true;

      this.clienteService.obterClientePorTelefone(this.pedido.cliente.telefone).subscribe(x => {
        if (!x || x.length == 0) {
          this.clienteService.criarCliente(this.pedido.cliente).then(x => {
          });
        }
      });

      this.service.criarPedido(this.pedido)
        .then(x => {
          this.openDialog('Pedido realizado com sucesso!', "Obrigado pela preferência, agora é só aguardar qualquer dúvida entrar em contato.", DialogType.Sucesso, true).afterClosed().subscribe(x => {
            this.redirecionarPara('/pedido/novo');
          });

          this.store.reset('pedido-cliente');
        })
        .catch(erro => this.openDialog('Atenção', "Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));

    } else {
      this.openDialog('Atenção', "Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro)
    }
  }
}
