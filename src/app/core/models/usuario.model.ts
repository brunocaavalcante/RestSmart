import { EnderecoModel } from "./endereco.model";

export interface UsuarioModel {
    id: string;
    photo: string;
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