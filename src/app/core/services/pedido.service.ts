import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable, catchError, map } from "rxjs";
import { PedidoModel, TipoPagamentoModel } from "../models/pedido.model";
import { Timestamp } from 'firebase/firestore';

@Injectable({ providedIn: 'root' })
export class PedidoService extends BaseService {
    constructor(public afs: AngularFirestore) {
        super()
    }

    obterPedido(id: string): Observable<PedidoModel> {
        return this.afs.doc(`pedidos/${id}`).valueChanges()
            .pipe(
                map((pedido) => {
                    if (pedido) {
                        return pedido as PedidoModel;
                    } else {
                        throw new Error('Pedido não encontrado');
                    }
                }),
                catchError(super.serviceError)
            );
    }

    obterPedidosPorData(dataInicio: Date, dataFim: Date): Observable<PedidoModel[]> {

        dataInicio.setHours(0, 0, 0, 0);
        dataFim.setHours(23, 59, 59, 999);
        const dtInicio = Timestamp.fromDate(dataInicio);
        const dtFim = Timestamp.fromDate(dataFim);

        return this.afs.collection<PedidoModel>('pedidos', (ref) =>
            ref.where('dataCadastro', '>=', dtInicio).where('dataCadastro', '<=', dtFim).orderBy('dataCadastro', 'desc'))
            .snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as PedidoModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(super.serviceError)
            );
    }

    atualizarPedido(item: PedidoModel) {
        return this.afs.collection('pedidos').doc(item.id).update(item);
    }

    criarPedido(item: PedidoModel) {
        return this.afs.collection(`pedidos`).add(item);
    }

    excluirPedido(item: PedidoModel): Promise<void> {
        return this.afs.collection('pedidos').doc(item.id).delete();
    }

    obterTiposPagamento(): Observable<TipoPagamentoModel[]> {
        return this.afs.collection<TipoPagamentoModel>('tipoPagamento').snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as TipoPagamentoModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(super.serviceError)
            );
    }
}