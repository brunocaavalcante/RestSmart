import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable, catchError, map } from "rxjs";
import { FuncionarioModel } from "../models/funcionario.model";

@Injectable({ providedIn: 'root' })
export class FuncionarioService extends BaseService {
    constructor(public afs: AngularFirestore) {
        super()
    }

    obterFuncionario(id: string): Observable<FuncionarioModel> {
        return this.afs.doc(`funcionarios/${id}`).valueChanges()
            .pipe(
                map((func) => {
                    if (func) {
                        return func as FuncionarioModel;
                    } else {
                        throw new Error('Funcionario não encontrado');
                    }
                }),
                catchError(super.serviceError)
            );
    }

    obterTodosFuncionarios(): Observable<FuncionarioModel[]> {
        return this.afs.collection<FuncionarioModel>('funcionarios').snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as FuncionarioModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(super.serviceError)
            );
    }

    atualizarFuncionario(item: FuncionarioModel) {
        return this.afs.collection('funcionarios').doc(item.id).update(item);
    }

    criarFuncionario(item: FuncionarioModel) {
        return this.afs.collection(`funcionarios`).add(item);
    }

    excluirFuncionario(item: FuncionarioModel): Promise<void> {
        return this.afs.collection('funcionarios').doc(item.id).delete();
    }
}