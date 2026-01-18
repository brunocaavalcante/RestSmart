import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RelatorioDespesaModel } from '../models/relatorio/relatorio.model';

@Injectable({ providedIn: 'root' })
export class RelatorioResumoMesService {
  private collection = 'relatorios-mensais';

  constructor(private afs: AngularFirestore) {}

  obterPorMesAno(ano: number, mes: number): Observable<RelatorioDespesaModel | null> {
    const id = `${ano}-${mes.toString().padStart(2, '0')}`;
    return this.afs.doc<RelatorioDespesaModel>(`${this.collection}/${id}`)
      .valueChanges().pipe(map(data => {
        if (!data) return null;
        return {
          ...data,
          id,
          dataUltimaAtualizacao: data.dataUltimaAtualizacao ? (data.dataUltimaAtualizacao as any).toDate() : undefined
        };
      }));
  }

  salvar(relatorio: RelatorioDespesaModel): Promise<void> {
    const id = `${relatorio.ano}-${relatorio.mes!.toString().padStart(2, '0')}`;
    return this.afs.doc(`${this.collection}/${id}`).set({
      ...relatorio,
      dataUltimaAtualizacao: new Date()
    }, { merge: true });
  }
}
