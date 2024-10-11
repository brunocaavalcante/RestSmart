import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { AngularFirestore } from "@angular/fire/compat/firestore";
import { RelatorioDespesaModel } from "../models/relatorio/relatorio.model";
import { catchError, map, firstValueFrom } from "rxjs";
import { PedidoModel } from "../models/pedido.model";
import { DespesaModel } from "../models/despesa.model";
import { timeStampToDate } from "../ultils/ultils";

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

    inserirRelatorioDespesaReceita(item: RelatorioDespesaModel) {

        if (item.valorDespesa! > 0 && item.valorVenda! > 0 && item.valorVendaPaga > 0 && item.ano! > 0 && item.mes! > 0) {
            return this.afs.collection('relatorios')
                .doc('relatorio-despesa-receita')
                .collection(`${item.ano}`).add(item);
        }

        return new Promise((resolve, reject) => { resolve(false); });
    }

    obterDadosRelatorioDespesaReceita(ano: number): Promise<RelatorioDespesaModel[]> {
        return firstValueFrom(
            this.afs.collection('relatorios')
                .doc('relatorio-despesa-receita')
                .collection(ano.toString())
                .snapshotChanges()
                .pipe(
                    map(actions =>
                        actions.map(a => {
                            const data = a.payload.doc.data() as RelatorioDespesaModel;
                            data.id = a.payload.doc.id;
                            return data;
                        })
                    ),
                    catchError(this.serviceError)));
    }

    carregaDespesaReceitaMes(listaVenda: PedidoModel[], listaDespesa: DespesaModel[], mes: number): RelatorioDespesaModel {

        const vendasDoMes = listaVenda.filter((x: any) => parseInt(timeStampToDate(x.dataCadastro).split('-')[1]) === mes);

        const vendasPagasDoMes = vendasDoMes.filter(x => x.status === "Pago");

        const despesasDoMes = listaDespesa.filter((x: any) => parseInt(timeStampToDate(x.dataCadastro).split('-')[1]) === mes);

        const totalVendas = vendasDoMes.reduce((acc, x) => acc + x.valorTotal, 0);

        const totalVendasPagas = vendasPagasDoMes.reduce((acc, x) => acc + x.valorTotal, 0);

        const totalDespesas = despesasDoMes.reduce((acc, x) => acc + x.valorTotal, 0);

        let item: RelatorioDespesaModel = {
            mes: mes,
            ano: new Date().getFullYear(),
            valorVenda: totalVendas,
            valorDespesa: totalDespesas,
            valorVendaPaga: totalVendasPagas
        };

        return item;
    }
}