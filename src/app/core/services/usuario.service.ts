import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AngularFirestore, AngularFirestoreDocument, } from '@angular/fire/compat/firestore';
import { UsuarioModel } from "../models/usuario.model";

@Injectable({ providedIn: 'root' })
export class UsuarioService extends BaseService {
    constructor(public afs: AngularFirestore, public afAuth: AngularFireAuth) {
        super()
    }

    async login(email: string, senha: string): Promise<boolean> {
        try {
            const result = await this.afAuth.signInWithEmailAndPassword(email, senha);
            const user = result.user;

            if (user) {
                localStorage.setItem('user', JSON.stringify(user));
                return true;
            } else {
                return false;
            }
        } catch (error) {
            console.error('Erro ao fazer login:', error);
            throw error;
        }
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
}