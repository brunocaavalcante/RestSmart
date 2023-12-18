import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ProdutoAppComponent } from "./produto.app.component";
import { NovoProdutoComponent } from "./novo-produto/novo-produto.component";
import { ListaProdutosComponent } from "./lista-produtos/lista-produtos.component";
import { UsuarioGuard } from "src/app/core/services/guards/usuario.guard";
import { CardapioDiaComponent } from "./cardapio-dia/cardapio-dia.component";

const router: Routes = [
    {
        path: '', component: ProdutoAppComponent,
        children: [
            {
                path: '', component: ListaProdutosComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path: 'cadastro', component: NovoProdutoComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path: 'cardapio-do-dia', component: CardapioDiaComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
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