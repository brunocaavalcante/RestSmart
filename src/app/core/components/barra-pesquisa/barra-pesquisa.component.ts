import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-barra-pesquisa',
  templateUrl: './barra-pesquisa.component.html',
  styleUrls: ['./barra-pesquisa.component.css']
})
export class BarraPesquisaComponent {

  @Input()
  itens: string[] = [];

  @Input()
  placeholder: string = "";

  @Input()
  icon: string = "search";

  @Input()
  showBtn: boolean = true;

  @Output()
  pesquisaRealizada = new EventEmitter<any>();

  selectedItem: string = '';

  pesquisar() {
    this.pesquisaRealizada.emit(this.selectedItem);
    this.selectedItem = '';
  }
}
