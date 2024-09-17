import { CategoriaProdutoModel } from "../produto.model";

export interface ProdutoRelatorioModel {
    qtdVendida: number,
    qtdEstoque: number,
    nome: string,
    valorTotal: number,
    valorCusto: number,
    valorVenda: number,
    id: string,
    categoria: CategoriaProdutoModel
}