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