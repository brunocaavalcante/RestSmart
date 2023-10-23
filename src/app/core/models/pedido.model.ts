import { FuncionarioModel } from "./funcionario.model";
import { ProdutoModel } from "./produto.model";
import { UsuarioModel } from "./usuario.model";

export interface PedidoModel {
    id: string;
    dataCadastro: Date;
    valorTotal: number;
    desconto: number;
    taxaEntrega: number;
    observacao: string;
    entregador: FuncionarioModel;
    produtos: ProdutoModel[];
    cliente: UsuarioModel;
    status: StatusPedidoModel;
    usuario: UsuarioModel;
    tipoPagamento: TipoPagamentoModel
}

export enum StatusPedidoModel {
    pendente = "Pendente",
    preparando = "Preparando",
    pronto = "Pronto",
    enviado = "Enviado",
    pago = "Pago",
    fiado = "Fiado",
    cancelado = "Cancelado"
}

export interface TipoPagamentoModel {
    id: string;
    descricao: string;
}
