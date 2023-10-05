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
        return this.afs.collection<UsuarioModel>('clientes').valueChanges()
            .pipe(
                catchError(super.serviceError)
            );
    }

    criarCliente(user: UsuarioModel) {
        return this.afs.collection(`clientes`).add(user);
    }
}