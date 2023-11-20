import { TipoPagamentoModel } from "./pedido.model";
import { UsuarioModel } from "./usuario.model";

export interface DespesaModel {
    id: string;
    dataCadastro: Date;
    dataVencimento: Date;
    valorTotal: number;
    valorPago: number;
    observacao: string;
    titulo: string;
    tipoDespesa: TipoDespesaModel;
    status: StatusDespesaModel;
    usuario: UsuarioModel;
    tipoPagamento: TipoPagamentoModel;
}

export enum StatusDespesaModel {
    pendente = "Pendente",
    pago = "Pago",
    vencida = "Vencida"
}

export interface TipoDespesaModel {
    id: string;
    nome: string;
}