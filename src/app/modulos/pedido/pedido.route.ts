import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { UsuarioGuard } from "src/app/core/services/guards/usuario.guard";
import { PedidoAppComponent } from "./pedido.app.component";

const router: Routes = [
    {
        path: '', component: PedidoAppComponent,
        children: [
            {
                //path: 'cadastro', component: CadastroUsuarioComponent,
                //canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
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