import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { AdministracaoAppComponent } from "./administracao.app.component";
import { MenuAdmComponent } from "./menu-adm/menu-adm.component";
import { UsuarioGuard } from "src/app/core/services/guards/usuario.guard";
import { ListaFuncionariosComponent } from "./funcionario/lista-funcionarios/lista-funcionarios.component";
import { NovoFuncionarioComponent } from "./funcionario/novo-funcionario/novo-funcionario.component";

const router: Routes = [
    {
        path: '', component: AdministracaoAppComponent,
        children: [
            {
                path: '', component: MenuAdmComponent,
                /*canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]*/
            },
            {
                path: 'funcionario', component: ListaFuncionariosComponent,
                /*canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]*/
            },
            {
                path: 'funcionario/cadastro', component: NovoFuncionarioComponent,
                /*canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]*/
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
export class AdministracaoRoutingModule { }