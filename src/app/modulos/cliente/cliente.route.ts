import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ClienteAppComponent } from "./cliente.app.component";
import { ListaClientesComponent } from "./lista-clientes/lista-clientes.component";
import { NovoClienteComponent } from "./novo-cliente/novo-cliente.component";
import { DetalheClienteComponent } from "./detalhe-cliente/detalhe-cliente.component";

const router: Routes = [
    {
        path: '', component: ClienteAppComponent,
        children: [
            { path: '', component: ListaClientesComponent },
            { path: 'cadastro', component: NovoClienteComponent },
            { path: 'consulta', component: DetalheClienteComponent },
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