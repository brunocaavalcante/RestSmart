import { EnderecoModel } from "./endereco.model";

export interface FuncionarioModel {
    id: string;
    photo: string;
    refPhoto: string;
    nome: string;
    telefone: string;
    telefoneAuxiliar: string;
    endereco: EnderecoModel;
    dataNascimento: Date;
    sexo: string;
    salario: number;
    cargo: CargoModel
}

export interface CargoModel {
    id: string;
    nome: string;
    ativo: boolean;
}