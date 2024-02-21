import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { AngularFirestore } from "@angular/fire/compat/firestore";
import { Observable, catchError, map } from "rxjs";
import { Timestamp } from "firebase/firestore";

@Injectable({ providedIn: 'root' })
export class NotificacaoService extends BaseService {
    constructor(public afs: AngularFirestore) {
        super()
    }

    obterTodos(): Observable<any[]> {
        return this.afs.collection<any>('notificacoes').snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as any;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(this.serviceError)
            );
    }

    obterPorData(dataInicio: Date): Observable<any[]> {
        dataInicio.setHours(0, 0, 0, 0);
        const dtInicio = Timestamp.fromDate(dataInicio);

        return this.afs.collection<any>('notificacoes', (ref) =>
            ref.where('data', '>=', dtInicio).orderBy('data', 'desc'))
            .snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as any;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(this.serviceError)
            );
    }

    atualizar(item: any) {
        return this.afs.collection('notificacoes').doc(item.id).update(item);
    }

    criar(item: any) {
        return this.afs.collection(`notificacoes`).add(item);
    }

    excluir(item: any): Promise<void> {
        return this.afs.collection('notificacoes').doc(item.id).delete();
    }
}