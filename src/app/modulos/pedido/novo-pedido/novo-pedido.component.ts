import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { FuncionarioService } from 'src/app/core/services/funcionario.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { StepResumoComponent } from './steps/step-resumo/step-resumo.component';

@Component({
  selector: 'app-novo-pedido',
  templateUrl: './novo-pedido.component.html',
  styleUrls: ['./novo-pedido.component.css']
})
export class NovoPedidoComponent extends BaseComponent implements OnInit {
  @ViewChild('stepResumo') stepResumo!: StepResumoComponent;
  pedido: any = { produtos: [] = [] };
  listaEntregadores: any[] = [];
  listaEntregadoresBar: any[] = [];
  showFiller = false;

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private funcionarioService: FuncionarioService,
  ) {
    super(route, store, dialog);
  }

  ngOnInit(): void {
    this.carregarFuncionarios();

    this.store.getData('pedido').subscribe(x => {
      if (x) {
        this.pedido = x;
        this.showFiller = true;
      }
    });
  }

  carregarFuncionarios() {
    this.store.getData('funcionarios').subscribe((value: any) => {
      if (value) {
        this.listaEntregadores = value.filter((x: any) => x.cargo.nome == 'Entregador');
        this.listaEntregadoresBar = this.listaEntregadores.map((x: { nome: any; }) => x.nome);
      } else {
        this.funcionarioService.obterTodosFuncionarios().subscribe(x => { this.store.setData('funcionarios', x); });
      }
    });
  }

  adicionarEntregador(nome: any) {
    if (nome) {
      this.pedido.entregador = this.listaEntregadores.find(x => x.nome == nome);
    }
  }

  adicionarItemPedido(item: any) {
    if (item) {
      var jaExiste = this.pedido.produtos.find((x: { nome: any; }) => x.nome == item.nome);

      if (jaExiste) {
        this.openDialog('Atenção', "Item já foi adicionado ao pedido", DialogType.Aviso);
      } else {
        item.qtd = 1;
        this.pedido.produtos.push(item);
      }
    }
  }

  removerItemPedido(index: any) {
    this.pedido.produtos.splice(index, 1);
  }

  removerEntregador() {
    this.pedido.entregador = null;
  }

  incrementarQuantidade(item: any) {
    item.qtd++;
  }

  decrementarQuantidade(item: any) {
    if (item.qtd > 1) item.qtd--;
  }

  onStepChange(event: any) {
    const stepIndex = event.selectedIndex;
    if (stepIndex === 2 && this.stepResumo) {
      this.stepResumo.inicializarTaxaEntrega();
    }
  }
}
