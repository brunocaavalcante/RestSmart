import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStore } from 'src/app/core/stores/local.store';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ListaProdutosComponent } from '../../produto/lista-produtos/lista-produtos.component';
import { BaseComponent } from 'src/app/core/components/base.component';
import { StepResumoComponent } from '../novo-pedido/steps/step-resumo/step-resumo.component';

@Component({
  selector: 'app-criar-pedido',
  standalone: false,
  templateUrl: './criar-pedido.component.html',
  styleUrl: './criar-pedido.component.css'
})
export class CriarPedidoComponent extends BaseComponent implements OnInit {
  @ViewChild('stepResumo') stepResumo!: StepResumoComponent;
  pedidosEmAndamento: any[] = [];

  constructor(
    router: Router,
    dialog: MatDialog,
    store: LocalStore
  ) { super(router, store, dialog); }

  ngOnInit() {
    this.carregarPedidosEmAndamento();
  }

  carregarPedidosEmAndamento() {
    this.store.getData('pedidosEmAndamento').subscribe((pedidos: any) => {
      this.pedidosEmAndamento = pedidos || [];
    });
  }

  novoPedido() {
    const novoPedido = {
      id: Date.now(),
      produtos: [],
      cliente: null,
      status: 'em_andamento'
    };
    this.pedidosEmAndamento.push(novoPedido);
    this.salvarPedidos();
  }

  decrementarQuantidade(item: any) {
    if (item.qtd > 1) item.qtd--;
    this.salvarPedidos();
  }

  incrementarQuantidade(item: any) {
    item.qtd++;
    this.salvarPedidos();
  }

  removerItemPedido(pedido: any, index: number) {
    pedido.produtos.splice(index, 1);
    this.salvarPedidos();
  }

  abrirSeletorProdutos(pedido: any) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.width = '80%';
    dialogConfig.height = '80%';
    dialogConfig.data = { showBtnNovoProduto: false };

    const dialogRef = this.dialog.open(ListaProdutosComponent, dialogConfig);

    dialogRef.componentInstance.adicionarProdutoPedido.subscribe((produto: any) => {
      if (produto) {
        const produtoExistente = pedido.produtos.find((p: any) => p.id === produto.id);

        if (produtoExistente) {
          produtoExistente.qtd++;
        } else {
          produto.qtd = 1;
          pedido.produtos.push(produto);
        }

        this.salvarPedidos();
      }
    });

    dialogRef.afterClosed().subscribe(() => {
      dialogRef.componentInstance.adicionarProdutoPedido.unsubscribe();
    });
  }

  cancelarPedido(pedido: any) {
    const index = this.pedidosEmAndamento.findIndex(p => p.id === pedido.id);
    if (index !== -1) {
      this.pedidosEmAndamento.splice(index, 1);
      this.salvarPedidos();
    }
  }

  finalizarPedido(pedido: any) {
    if (this.stepResumo && this.stepResumo.form.valid) {
      this.stepResumo.salvar();
      this.cancelarPedido(pedido);
    }
  }

  private salvarPedidos() {
    this.store.setData('pedidosEmAndamento', this.pedidosEmAndamento);
  }
}
