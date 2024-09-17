export interface ProdutoModel {
    nome: string;
    descricao: string;
    id: string;
    categoriaProduto: CategoriaProdutoModel;
    urlImagem: string;
    refImagem: string;
    disponibilidade: boolean;
    valorCusto: number;
    valorVenda: number;
    status: string;
    qtd?: number;
}

export interface CategoriaProdutoModel {
    id: string;
    nome: string;
    ativa: boolean;
}