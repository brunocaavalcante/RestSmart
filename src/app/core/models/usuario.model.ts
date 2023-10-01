import { EnderecoModel } from "./endereco.model";

export interface UsuarioModel {
    nome: string;
    telefone: string;
    telefoneAuxiliar: string;
    endereco: EnderecoModel;
    email: string;
    senha: string;
    confirmarSenha: string;
    dataNascimento: Date;
    sexo: string;
}