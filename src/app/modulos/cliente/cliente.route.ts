import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ClienteAppComponent } from "./cliente.app.component";
import { ListaClientesComponent } from "./lista-clientes/lista-clientes.component";

const router: Routes = [
    {
        path: '', component: ClienteAppComponent,
        children: [
            { path: '', component: ListaClientesComponent },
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