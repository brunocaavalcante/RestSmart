import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable, catchError, map } from "rxjs";
import { CategoriaProdutoModel, ProdutoModel } from "../models/produto.model";

@Injectable({ providedIn: 'root' })
export class ProdutoService extends BaseService {
    constructor(public afs: AngularFirestore) {
        super()
    }

    obterproduto(id: string): Observable<ProdutoModel> {
        return this.afs.doc(`produtos/${id}`).valueChanges()
            .pipe(
                map((produto) => {
                    if (produto) {
                        return produto as ProdutoModel;
                    } else {
                        throw new Error('Produto não encontrado');
                    }
                }),
                catchError(super.serviceError)
            );
    }

    obterTodosProdutos(): Observable<ProdutoModel[]> {
        return this.afs.collection<ProdutoModel>('produtos').snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as ProdutoModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(super.serviceError)
            );
    }

    atualizarProduto(item: ProdutoModel) {
        return this.afs.collection('produtos').doc(item.id).update(item);
    }

    criarProduto(item: ProdutoModel) {
        return this.afs.collection(`produtos`).add(item);
    }

    excluirProduto(item: ProdutoModel): Promise<void> {
        return this.afs.collection('produtos').doc(item.id).delete();
    }

    /*Categoria Produto*/
    obterCategorias(): Observable<CategoriaProdutoModel[]> {
        return this.afs.collection<CategoriaProdutoModel>('categoriaProdutos').snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as CategoriaProdutoModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(super.serviceError)
            );
    }

    criarCategoriaProduto(item: CategoriaProdutoModel) {
        return this.afs.collection(`categoriaProdutos`).add(item);
    }

    //Cardápio do dia
    obterProdutosCardapioDia(): Observable<ProdutoModel[]> {
        return this.afs.collection<ProdutoModel>('cardapio-dia').snapshotChanges()
            .pipe(
                map((actions) =>
                    actions.map((a) => {
                        const data = a.payload.doc.data() as ProdutoModel;
                        data.id = a.payload.doc.id;
                        return data;
                    })),
                catchError(super.serviceError)
            );
    }

    incluirProdutoCardapioDia(item: ProdutoModel) {
        return this.afs.collection(`cardapio-dia`).add(item);
    }

    excluirProdutoCardapioDia(item: ProdutoModel): Promise<void> {
        return this.afs.collection('cardapio-dia').doc(item.id).delete();
    }
}