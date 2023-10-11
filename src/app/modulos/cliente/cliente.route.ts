import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ClienteAppComponent } from "./cliente.app.component";
import { ListaClientesComponent } from "./lista-clientes/lista-clientes.component";
import { NovoClienteComponent } from "./novo-cliente/novo-cliente.component";
import { DetalheClienteComponent } from "./detalhe-cliente/detalhe-cliente.component";
import { UsuarioGuard } from "src/app/core/services/guards/usuario.guard";

const router: Routes = [
    {
        path: '', component: ClienteAppComponent,
        children: [
            {
                path: '', component: ListaClientesComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path: 'cadastro', component: NovoClienteComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path: 'consulta', component: DetalheClienteComponent,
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
export class ClienteRoutingModule { }