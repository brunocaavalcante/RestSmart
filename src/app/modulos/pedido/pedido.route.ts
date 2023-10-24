import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { UsuarioGuard } from "src/app/core/services/guards/usuario.guard";
import { PedidoAppComponent } from "./pedido.app.component";
import { NovoPedidoComponent } from "./novo-pedido/novo-pedido.component";
import { ListaPedidosComponent } from "./lista-pedidos/lista-pedidos.component";

const router: Routes = [
    {
        path: '', component: PedidoAppComponent,
        children: [
            {
                path: '', component: ListaPedidosComponent,
                //canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path: 'cadastro', component: NovoPedidoComponent,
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
export class PedidoRoutingModule { }