import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { UsuarioModel } from "../models/usuario.model";
import { Observable, catchError, map } from "rxjs";

@Injectable({ providedIn: 'root' })
export class ClienteService extends BaseService {
    constructor(public afs: AngularFirestore) {
        super()
    }

    obterCliente(id: string): Observable<UsuarioModel> {
        return this.afs.doc(`clientes/${id}`).valueChanges()
            .pipe(
                map((usuario) => {
                    if (usuario) {
                        return usuario as UsuarioModel;
                    } else {
                        throw new Error('Usuário não encontrado');
                    }
                }),
                catchError(super.serviceError)
            );
    }

    obterTodosClientes(): Observable<UsuarioModel[]> {
        return this.afs.collection<UsuarioModel>('clientes').snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as UsuarioModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(super.serviceError)
            );
    }

    atualizarCliente(user: UsuarioModel) {
        return this.afs.collection('clientes').doc(user.id).update(user);
    }

    criarCliente(user: UsuarioModel) {
        return this.afs.collection(`clientes`).add(user);
    }

    excluirCliente(user: UsuarioModel): Promise<void> {
        return this.afs.collection('clientes').doc(user.id).delete();
    }
}