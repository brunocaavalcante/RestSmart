export interface RelatorioDespesaModel {
    id?: string;
    ano?: number;
    mes?: number;
    dataUltimaAtualizacao?: Date;
    valorVenda?: number;
    valorDespesa?: number;
    valorVendaPaga: number;
}