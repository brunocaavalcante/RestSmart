import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AngularFirestore, AngularFirestoreDocument, } from '@angular/fire/compat/firestore';
import { UsuarioModel } from "../models/usuario.model";
import { Observable, catchError, map } from "rxjs";

@Injectable({ providedIn: 'root' })
export class UsuarioService extends BaseService {
    constructor(public afs: AngularFirestore, public afAuth: AngularFireAuth) {
        super()
    }

    login(email: string, senha: string): Promise<any> {
        try {
            return this.afAuth.signInWithEmailAndPassword(email, senha);
        } catch (error) {
            console.error('Erro ao fazer login:', error);
            throw error;
        }
    }

    obterUsuario(id: string): Observable<UsuarioModel> {
        return this.afs.doc(`users/${id}`).valueChanges()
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

    obterTodosUsuarios(): Observable<UsuarioModel[]> {
        return this.afs.collection<UsuarioModel>('users').snapshotChanges()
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

    criarUsuario(model: UsuarioModel) {
        return this.afAuth
            .createUserWithEmailAndPassword(model.email, model.senha)
            .then((result) => {
                model.id = result.user?.uid ?? "";
                this.setUserData(model);
                return model;
            })
            .catch((error) => {
                return error;
            });
    }

    setUserData(user: UsuarioModel) {
        const userRef: AngularFirestoreDocument<any> = this.afs.doc(`users/${user.id}`);
        return userRef.set(user, { merge: true });
    }

    atualizarUsuario(item: UsuarioModel) {
        return this.afs.collection('users').doc(item.id).update(item);
    }

    logout(): Promise<void> {
        try {
            return this.afAuth.signOut();
        } catch (error) {
            console.error('Erro ao fazer logout:', error);
            throw error;
        }
    }
}