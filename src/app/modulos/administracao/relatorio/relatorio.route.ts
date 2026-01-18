import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { RelatorioAppComponent } from "./ralatorio.app.component";
import { HomeRelatorioComponent } from "./home-relatorio/home-relatorio.component";
import { UsuarioGuard } from "src/app/core/services/guards/usuario.guard";
import { RelatorioFiadosComponent } from "./relatorio-fiados/relatorio-fiados.component";
import { RelatorioProdutoComponent } from "./relatorio-produto/relatorio-produto.component"
import { RelatorioResumoMensalComponent } from "./relatorio-resumo-mensal/relatorio-resumo-mensal.component";

const router: Routes = [
    {
        path: '', component: RelatorioAppComponent,
        children: [
            {
                path: '', component: HomeRelatorioComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path: 'relatorio-fiados', component: RelatorioFiadosComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path: 'relatorio-produtos', component: RelatorioProdutoComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path:'resumo-mensal', component: RelatorioResumoMensalComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            }
        ]
    }
]

@NgModule({
    imports: [
        RouterModule.forChild(router)
    ],
    exports: [RouterModule]
})
export class RelatorioRoutingModule { }