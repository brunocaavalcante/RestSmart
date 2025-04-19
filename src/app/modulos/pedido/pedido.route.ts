import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { UsuarioGuard } from "src/app/core/services/guards/usuario.guard";
import { PedidoAppComponent } from "./pedido.app.component";
import { NovoPedidoComponent } from "./novo-pedido/novo-pedido.component";
import { ListaPedidosComponent } from "./lista-pedidos/lista-pedidos.component";
import { ClienteNovoPedidoComponent } from "./cliente/cliente-novo-pedido/cliente-novo-pedido.component";
import { ClienteInfoPedidoComponent } from "./cliente/cliente-info-pedido/cliente-info-pedido.component";
import { ClienteDetalhePedidoComponent } from "./cliente/cliente-detalhe-pedido/cliente-detalhe-pedido.component";
import { ResumoPedidoComponent } from "./cliente/resumo-pedido/resumo-pedido.component";
import { PedidosPendentesClienteComponent } from "./pedidos-pendentes-cliente/pedidos-pendentes-cliente.component";
import { CriarPedidoComponent } from "./criar-pedido/criar-pedido.component";

const router: Routes = [
    {
        path: '', component: PedidoAppComponent,
        children: [
            {
                path: '', component: ListaPedidosComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path: 'cadastro', component: NovoPedidoComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            { path: 'pendentes/cliente', component: PedidosPendentesClienteComponent, canActivate: [UsuarioGuard], canLoad: [UsuarioGuard] },
            { path: 'novo', component: ClienteNovoPedidoComponent },
            { path: 'criar-pedido', component: CriarPedidoComponent },
            { path: 'cliente', component: ClienteInfoPedidoComponent },
            { path: 'detalhe', component: ClienteDetalhePedidoComponent },
            { path: 'resumo', component: ResumoPedidoComponent },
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