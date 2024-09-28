import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable, catchError, map } from "rxjs";
import { PedidoModel, TipoPagamentoModel } from "../models/pedido.model";
import { Timestamp } from 'firebase/firestore';

@Injectable({ providedIn: 'root' })
export class PedidoService extends BaseService {
    soundPlayedForOrder: { [orderId: string]: boolean } = {};
    totalFiado = 0;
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
                catchError(this.serviceError)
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
                catchError(this.serviceError)
            );
    }

    obterPedidosPorMes(ano: number, mes: number): Observable<PedidoModel[]> {
        const dataInicio = new Date(ano, mes - 1, 1);
        dataInicio.setHours(0, 0, 0, 0);

        const dataFim = new Date(ano, mes, 0);
        dataFim.setHours(23, 59, 59, 999);

        const dtInicio = Timestamp.fromDate(dataInicio);
        const dtFim = Timestamp.fromDate(dataFim);

        return this.afs.collection<PedidoModel>('pedidos', (ref) =>
            ref.where('dataCadastro', '>=', dtInicio)
                .where('dataCadastro', '<=', dtFim)
                .orderBy('dataCadastro', 'desc'))
            .snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as PedidoModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(this.serviceError)
            );
    }

    obterPedidosPendentes(): Observable<PedidoModel[]> {
        return this.afs
            .collection<PedidoModel>('pedidos', (ref) =>
                ref.where("status", "==", "Pendente").orderBy('dataCadastro', 'desc'))
            .snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as PedidoModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(this.serviceError));
    }

    obterPedidosPendentesPorCliente(clienteId: any): Observable<PedidoModel[]> {
        return this.afs
            .collection<PedidoModel>('pedidos', (ref) =>
                ref.where("status", "==", "Pendente")
                    .where("cliente.id", "==", clienteId).orderBy('dataCadastro', 'desc'))
            .snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as PedidoModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(this.serviceError));
    }

    atualizarPedido(item: PedidoModel) {
        return this.afs.collection('pedidos').doc(item.id).update(item);
    }

    atualizarStatusPedido(pedidoId: string, novoStatus: string) {
        return this.afs.collection('pedidos').doc(pedidoId).update({ status: novoStatus });
    }

    atualizarImpressoPedido(pedidoId: string, impresso: boolean) {
        return this.afs.collection('pedidos').doc(pedidoId).update({ impresso: impresso });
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
                catchError(this.serviceError)
            );
    }

    getPedidosAgrupadosPorCliente(pedidos: any[]): { cliente: string, valorTotal: number, pedidos: any[] }[] {
        const pedidosAgrupados: { [cliente: string]: { total: number, pedidos: any[] } } = {};
        this.totalFiado = 0;

        pedidos.forEach((pedido) => {
            const clienteNome = pedido.cliente.nome;
            if (pedidosAgrupados[clienteNome]) {
                pedidosAgrupados[clienteNome].total += pedido.valorTotal;
                pedidosAgrupados[clienteNome].pedidos.push(pedido);
                this.totalFiado += pedido.valorTotal;
            } else {
                pedidosAgrupados[clienteNome] = { total: pedido.valorTotal, pedidos: [pedido] };
                this.totalFiado += pedido.valorTotal;
            }
        });

        const pedidosArray = Object.keys(pedidosAgrupados).map(cliente => ({
            cliente,
            valorTotal: pedidosAgrupados[cliente].total,
            pedidos: pedidosAgrupados[cliente].pedidos
        }));
        pedidosArray.sort((a, b) => b.valorTotal - a.valorTotal);
        return pedidosArray;
    }
}