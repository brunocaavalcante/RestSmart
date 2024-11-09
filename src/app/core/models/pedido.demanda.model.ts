import { ClienteModel } from "./cliente.model";
import { ProdutoModel } from "./produto.model";

export interface PedidoDemandaModel {
    id?: string;
    dataCadastro: any;
    qtdEntrada: number;
    qtdVenda: number;
    qtdPerdida: number;
    valorCusto: number;
    valorVenda: number;
    status: string;
    cliente: ClienteModel;
    produto: ProdutoModel;
}