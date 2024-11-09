import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './modulos/navegacao/home/home.component';
import { UsuarioGuard } from './core/services/guards/usuario.guard';

const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    canActivate: [UsuarioGuard], canLoad: [UsuarioGuard]
  },
  {
    path: 'usuario',
    loadChildren: () => import('./modulos/usuario/usuario.module')
      .then(m => m.UsuarioModule)
  },
  {
    path: 'administracao',
    loadChildren: () => import('./modulos/administracao/administracao.module')
      .then(m => m.AdministracaoModule)
  },
  {
    path: 'relatorio',
    loadChildren: () => import('./modulos/administracao/relatorio/relatorio.module')
      .then(m => m.RelatorioModule)
  },
  {
    path: 'cliente',
    loadChildren: () => import('./modulos/cliente/cliente.module')
      .then(m => m.ClienteModule)
  },
  {
    path: 'produto',
    loadChildren: () => import('./modulos/produto/produto.module')
      .then(m => m.ProdutoModule)
  },
  {
    path: 'pedido',
    loadChildren: () => import('./modulos/pedido/pedido.module')
      .then(m => m.PedidoModule)
  },
  {
    path: 'pedido-sob-demanda',
    loadChildren: () => import('./modulos/pedido-sob-demanda/pedido-sob-demanda.module')
      .then(m => m.PedidoSobDemandaModule)
  },
  {
    path: 'despesa',
    loadChildren: () => import('./modulos/administracao/despesa/despesa.module')
      .then(m => m.DespesaModule)
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
