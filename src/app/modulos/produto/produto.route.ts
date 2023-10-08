import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ProdutoAppComponent } from "./produto.app.component";

const router: Routes = [
    {
        path: '', component: ProdutoAppComponent,
        children: []
    }
]

@NgModule({
    imports: [
        RouterModule.forChild(router)
    ],
    exports: [RouterModule]
})
export class ProdutoRoutingModule { }