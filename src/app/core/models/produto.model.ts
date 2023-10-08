export interface ProdutoModel {
    nome: string;
    descricao: string;
    dataCadastro: Date;
    id: string;
    categoriaProduto: CategoriaProdutoModel;
    urlImagem: string;
    refImagem: string;
    disponibilidade: boolean;
    valorCusto: number;
    valorVenda: number;
    status: number;
}

export interface CategoriaProdutoModel {
    id: string;
    descricao: string;
    ativa: boolean;
}