import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ProdutoAppComponent } from "./produto.app.component";
import { NovoProdutoComponent } from "./novo-produto/novo-produto.component";
import { ListaProdutosComponent } from "./lista-produtos/lista-produtos.component";

const router: Routes = [
    {
        path: '', component: ProdutoAppComponent,
        children: [
            { path: '', component: ListaProdutosComponent },
            { path: 'cadastro', component: NovoProdutoComponent },
        ]
    }
]

@NgModule({
    imports: [
        RouterModule.forChild(router)
    ],
    exports: [RouterModule]
})
export class ProdutoRoutingModule { }