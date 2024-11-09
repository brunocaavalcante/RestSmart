import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { catchError, map, Observable } from "rxjs";
import { PedidoDemandaModel } from "../models/pedido.demanda.model";
import { Timestamp } from "firebase/firestore";
import { AngularFirestore, DocumentReference } from "@angular/fire/compat/firestore";

@Injectable({ providedIn: 'root' })
export class PedidoDemandaService extends BaseService {

    collectionPath = 'pedidos-demanda';

    constructor(private readonly afs: AngularFirestore) {
        super();
    }

    createDemanda(demanda: PedidoDemandaModel): Observable<DocumentReference<PedidoDemandaModel>> {
        return new Observable((observer) => {
            this.afs.collection<PedidoDemandaModel>(this.collectionPath).add(demanda)
                .then(ref => observer.next(ref))
                .catch(err => observer.error(this.serviceError(err)));
        });
    }

    obterDemandaPorCliente(dataInicio: Date, dataFim: Date, clientId: string): Observable<PedidoDemandaModel[]> {

        dataInicio.setHours(0, 0, 0, 0);
        dataFim.setHours(23, 59, 59, 999);
        const dtInicio = Timestamp.fromDate(dataInicio);
        const dtFim = Timestamp.fromDate(dataFim);

        return this.afs.collection<PedidoDemandaModel>(this.collectionPath, (ref) =>
            ref.where("cliente.id", "==", clientId)
                .where('dataCadastro', '>=', dtInicio)
                .where('dataCadastro', '<=', dtFim)
                .orderBy('dataCadastro', 'desc'))
            .snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as PedidoDemandaModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(this.serviceError)
            );
    }

    updateDemanda(demanda: Partial<PedidoDemandaModel>): Observable<void> {
        return new Observable((observer) => {
            this.afs.collection<PedidoDemandaModel>(this.collectionPath).doc(demanda.id).update(demanda)
                .then(() => observer.next())
                .catch(err => observer.error(this.serviceError(err)));
        });
    }

    deleteDemanda(id: string): Observable<void> {
        return new Observable((observer) => {
            this.afs.collection<PedidoDemandaModel>(this.collectionPath).doc(id).delete()
                .then(() => observer.next())
                .catch(err => observer.error(this.serviceError(err)));
        });
    }
}
