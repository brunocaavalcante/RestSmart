import { Component, EventEmitter, Input, Output } from '@angular/core';

interface Tab {
  label: string;
  content: string;
}

@Component({
  selector: 'app-chips-tabs',
  templateUrl: './chips-tabs.component.html',
  styleUrls: ['./chips-tabs.component.css']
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
