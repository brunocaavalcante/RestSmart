import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { UsuarioAppComponent } from "./usuario.app.component";
import { CadastroUsuarioComponent } from "./cadastro-usuario/cadastro-usuario.component";
import { LoginComponent } from "./login/login.component";
import { UsuarioGuard } from "src/app/core/services/guards/usuario.guard";
import { ListaUsuariosComponent } from "./lista-usuarios/lista-usuarios.component";
import { MeuPerfilComponent } from "./meu-perfil/meu-perfil.component";
import { NotificacoesComponent } from "./notificacoes/notificacoes.component";

const router: Routes = [
    {
        path: '', component: UsuarioAppComponent,
        children: [
            {
                path: '', component: ListaUsuariosComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path: 'cadastro', component: CadastroUsuarioComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path: 'meu-perfil', component: MeuPerfilComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            {
                path: 'notificacoes', component: NotificacoesComponent,
                canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
            },
            { path: 'login', component: LoginComponent }
        ]
    }
]

@NgModule({
    imports: [
        RouterModule.forChild(router)
    ],
    exports: [RouterModule]
})
export class UsuarioRoutingModule { }