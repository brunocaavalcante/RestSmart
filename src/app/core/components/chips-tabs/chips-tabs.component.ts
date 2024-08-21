import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';

interface Tab {
  label: string;
  content: string;
}

@Component({
  selector: 'app-chips-tabs',
  templateUrl: './chips-tabs.component.html',
  styleUrls: ['./chips-tabs.component.css'] // Corrigido o typo 'styleUrls'
})
export class ChipsTabsComponent {
  @Input()
  tabs: Tab[] = [];

  @Output()
  changeSelection = new EventEmitter<any>();

  selectedTab: number = 0;

  change(item: any, index: number) {
    this.selectedTab = index;
    this.changeSelection.emit(item);
  }
}
