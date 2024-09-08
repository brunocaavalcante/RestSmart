import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { HttpClient } from "@angular/common/http";
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { ClienteModel } from "../models/cliente.model";

@Injectable({
    providedIn: 'root'
})
export class EnderecoService extends BaseService {
    constructor(private http: HttpClient, public afs: AngularFirestore) {
        super();
    }

    atualizarTaxaEntregaEndereco(cliente: ClienteModel) {
        return this.afs.collection('clientes').doc(cliente.id).update({ 'endereco.taxaEntrega': cliente.endereco.taxaEntrega });
    }

    getEnderecoByCep(cep: string) {
        return this.http.get(`https://viacep.com.br/ws/${cep}/json/`);
    }
}