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
    status: string;
}

export interface CategoriaProdutoModel {
    id: string;
    nome: string;
    ativa: boolean;
}