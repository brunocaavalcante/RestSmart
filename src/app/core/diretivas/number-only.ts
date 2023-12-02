import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
    selector: '[number-only]'
})
export class NumberOnlyDirective {
    // RegEx para permitir apenas números
    private regex: RegExp = new RegExp(/^[0-9]*$/);

    // Lista de teclas especiais que não devem ser bloqueadas
    private specialKeys: Array<string> = ['Backspace', 'Tab', 'End', 'Home', 'ArrowLeft', 'ArrowRight'];

    constructor(private el: ElementRef) { }

    @HostListener('keydown', ['$event'])
    onKeyDown(event: KeyboardEvent) {
        // Permitir teclas especiais
        if (this.specialKeys.indexOf(event.key) !== -1) {
            return;
        }

        // Verificar se o caractere digitado é um número
        const currentInput: string = this.el.nativeElement.value;
        const nextInput: string = currentInput.concat(event.key);
        if (nextInput && !String(nextInput).match(this.regex)) {
            event.preventDefault();
        }
    }
}
