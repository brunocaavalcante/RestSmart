import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { DespesaAppComponent } from "./despesa.app.component";
import { ListaDespesasComponent } from "./lista-despesas/lista-despesas.component";
import { UsuarioGuard } from "src/app/core/services/guards/usuario.guard";
import { NovaDespesaComponent } from "./nova-despesa/nova-despesa.component";

const router: Routes = [
    {
        path: '', component: DespesaAppComponent,
        children: [
            {
                path: '', component: ListaDespesasComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path: 'cadastro', component: NovaDespesaComponent,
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
export class DespesaRoutingModule { }