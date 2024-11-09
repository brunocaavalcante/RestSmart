import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { PedidoSobDemandaAppComponent } from "./pedido-sob-demanda.app.component";
import { HomeComponent } from "./home/home.component";

const router: Routes = [
    {
        path: '', component: PedidoSobDemandaAppComponent,
        children: [
            { path: 'home', component: HomeComponent }
        ]
    }
]

@NgModule({
    imports: [
        RouterModule.forChild(router)
    ],
    exports: [RouterModule]
})
export class PedidoSobDemandaRoutingModule { }