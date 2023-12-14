import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable, catchError, map } from "rxjs";
import { ClienteModel } from "../models/cliente.model";

@Injectable({ providedIn: 'root' })
export class ClienteService extends BaseService {
    constructor(public afs: AngularFirestore) {
        super()
    }

    obterCliente(id: string): Observable<ClienteModel> {
        return this.afs.doc(`clientes/${id}`).valueChanges()
            .pipe(
                map((usuario) => {
                    if (usuario) {
                        return usuario as ClienteModel;
                    } else {
                        throw new Error('Usuário não encontrado');
                    }
                }),
                catchError(super.serviceError)
            );
    }

    obterTodosClientes(): Observable<ClienteModel[]> {
        return this.afs.collection<ClienteModel>('clientes').snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as ClienteModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(super.serviceError)
            );
    }

    obterClientePorTelefone(telefone: string): Observable<ClienteModel[]> {
        return this.afs.collection<ClienteModel>('clientes', (ref) =>
            ref.where('telefone', '==', telefone))
            .snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as ClienteModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(super.serviceError)
            );
    }

    atualizarCliente(user: ClienteModel) {
        return this.afs.collection('clientes').doc(user.id).update(user);
    }

    criarCliente(user: ClienteModel) {
        return this.afs.collection(`clientes`).add(user);
    }

    excluirCliente(user: ClienteModel): Promise<void> {
        return this.afs.collection('clientes').doc(user.id).delete();
    }
}