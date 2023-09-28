import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { UsuarioAppComponent } from "./usuario.app.component";
import { CadastroUsuarioComponent } from "./cadastro-usuario/cadastro-usuario.component";
import { LoginComponent } from "./login/login.component";

const router: Routes = [
    {
        path: '', component: UsuarioAppComponent,
        children: [
            { path: 'cadastro', component: CadastroUsuarioComponent },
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