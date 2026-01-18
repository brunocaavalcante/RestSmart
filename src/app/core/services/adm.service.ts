import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { AngularFirestore } from "@angular/fire/compat/firestore";

@Injectable({ providedIn: 'root' })
export class AdmService extends BaseService {
    constructor(public afs: AngularFirestore) {
        super()
    }

    obterLojas() {
        return this.afs.collection('lojas').valueChanges();
    }

    alterarStatusLoja(status: boolean) {
        return this.afs.collection('lojas').doc('inocoop-1').update({ status: status });
    }
}