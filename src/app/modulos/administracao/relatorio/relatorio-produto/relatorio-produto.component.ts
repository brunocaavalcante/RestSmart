import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { BaseComponent } from 'src/app/core/components/base.component';
import { CategoriaProdutoModel } from 'src/app/core/models/produto.model';
import { ProdutoRelatorioModel } from 'src/app/core/models/relatorio/produto.relatorio.model';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { ProdutoService } from 'src/app/core/services/produto.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { obterData } from 'src/app/core/ultils/ultils';

@Component({
  selector: 'app-relatorio-produto',
  templateUrl: './relatorio-produto.component.html',
  styleUrl: './relatorio-produto.component.css'
})
export class RelatorioProdutoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  pageSize: number = 5;
  pageSizeOptions: number[] = [2, 5, 10];
  pageIndex: number = 0;
  lista: ProdutoRelatorioModel[] = [];
  listaAux: ProdutoRelatorioModel[] = [];
  listaCategorias: CategoriaProdutoModel[] = [];
  dtInicio!: string;
  dtFim!: string;
  nome!: string;
  categoria!: string;

  constructor(router: Router, store: LocalStore, dialog: MatDialog,
    private service: PedidoService,
    private produtoService: ProdutoService,
    private spinner: NgxSpinnerService
  ) { super(router, store, dialog); }

  ngOnInit() {
    this.spinner.show();
    setTimeout(() => {
      this.dtInicio = obterData();
      this.dtFim = obterData();
      this.carregarPedidos();
      this.carregarCategorias();
      this.spinner.hide();
    });
  }

  carregarCategorias() {
    this.produtoService.obterCategorias().subscribe(x => {
      this.listaCategorias = x.reverse();
    });
  }

  carregarPedidos() {
    this.service.obterPedidosPorData(new Date(this.dtInicio.replace("-", ",")), new Date(this.dtFim.replace("-", ",")))
      .subscribe(pedidos => {
        const relatorioMap = new Map<string, ProdutoRelatorioModel>();

        pedidos.forEach(pedido => {
          pedido.produtos.forEach(produto => {
            if (relatorioMap.has(produto.id)) {

              const relatorioProduto = relatorioMap.get(produto.id);
              if (relatorioProduto) {
                relatorioProduto.qtdVendida += produto.qtd ?? 1;
                relatorioProduto.valorTotal += (produto.valorVenda * produto.qtd!);
              }
            } else {
              relatorioMap.set(produto.id, {
                id: produto.id,
                nome: produto.nome,
                categoria: produto.categoriaProduto,
                qtdVendida: produto.qtd ?? 1,
                qtdEstoque: 0,
                valorCusto: produto.valorCusto,
                valorVenda: produto.valorVenda,
                valorTotal: (produto.valorVenda * produto.qtd!),
              });
            }
          });
        });

        this.listaAux = Array.from(relatorioMap.values()).sort((a, b) => b.qtdVendida - a.qtdVendida);
        this.lista = this.listaAux;
        this.filter();
      });
  }

  ngAfterViewInit(): void {
    this.paginator._intl.firstPageLabel = 'Primeira página';
    this.paginator._intl.lastPageLabel = 'Última página';
    this.paginator._intl.nextPageLabel = 'Próxima página';
    this.paginator._intl.previousPageLabel = 'Página anterior';
    this.paginator._intl.itemsPerPageLabel = 'Itens por página';
  }

  onPageChange(event: any): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
  }

  filterCategoria(event: any) {
    this.categoria = event.target.value;
    this.filter();
  }

  filter() {
    this.listaAux = this.lista;

    if (this.nome)
      this.listaAux = this.listaAux.filter(x => x.nome.toUpperCase().includes(this.nome.toUpperCase()));

    if (this.categoria)
      this.listaAux = this.listaAux.filter(x => x.categoria.nome.toUpperCase().includes(this.categoria.toUpperCase()));
  }
}