import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable, catchError, map } from "rxjs";
import { DespesaModel, TipoDespesaModel } from "../models/despesa.model";
import { Timestamp } from "firebase/firestore";
import { TipoPagamentoModel } from "../models/pedido.model";

@Injectable({ providedIn: 'root' })
export class DespesaService extends BaseService {
    constructor(public afs: AngularFirestore) {
        super()
    }

    obterDespesa(id: string): Observable<DespesaModel> {
        return this.afs.doc(`despesas/${id}`).valueChanges()
            .pipe(
                map((func) => {
                    if (func) {
                        return func as DespesaModel;
                    } else {
                        throw new Error('despesa não encontrada');
                    }
                }),
                catchError(this.serviceError)
            );
    }

    obterDespesasPorData(dataInicio: Date, dataFim: Date): Observable<DespesaModel[]> {

        dataInicio.setHours(0, 0, 0, 0);
        dataFim.setHours(23, 59, 59, 999);
        const dtInicio = Timestamp.fromDate(dataInicio);
        const dtFim = Timestamp.fromDate(dataFim);

        return this.afs.collection<DespesaModel>('despesas', (ref) =>
            ref.where('dataCadastro', '>=', dtInicio).where('dataCadastro', '<=', dtFim).orderBy('dataCadastro', 'desc'))
            .snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as DespesaModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(this.serviceError)
            );
    }

    obterDespesaPorMes(ano: number, mes: number): Observable<DespesaModel[]> {
        const dataInicio = new Date(ano, mes - 1, 1);
        dataInicio.setHours(0, 0, 0, 0);

        const dataFim = new Date(ano, mes, 0);
        dataFim.setHours(23, 59, 59, 999);

        const dtInicio = Timestamp.fromDate(dataInicio);
        const dtFim = Timestamp.fromDate(dataFim);

        return this.afs.collection<DespesaModel>('despesas', (ref) =>
            ref.where('dataCadastro', '>=', dtInicio).where('dataCadastro', '<=', dtFim).orderBy('dataCadastro', 'desc'))
            .snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as DespesaModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(this.serviceError));
    }

    atualizarDespesa(item: DespesaModel) {
        return this.afs.collection('despesas').doc(item.id).update(item);
    }

    criarDespesa(item: DespesaModel) {
        return this.afs.collection(`despesas`).add(item);
    }

    excluirDespesa(item: DespesaModel): Promise<void> {
        return this.afs.collection('despesas').doc(item.id).delete();
    }

    /**tipo despesa */
    obterTodosTipoDespesas(): Observable<TipoDespesaModel[]> {
        return this.afs.collection<TipoDespesaModel>('tipoDespesa').snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as TipoDespesaModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(this.serviceError)
            );
    }

    atualizarTipoDespesa(item: TipoDespesaModel) {
        return this.afs.collection('tipoDespesa').doc(item.id).update(item);
    }

    criarTipoDespesa(item: TipoDespesaModel) {
        return this.afs.collection(`tipoDespesa`).add(item);
    }

    excluirTipoDespesa(item: TipoDespesaModel): Promise<void> {
        return this.afs.collection('tipoDespesa').doc(item.id).delete();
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
}