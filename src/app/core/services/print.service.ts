// print.service.ts
import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root',
})
export class PrintService {
    private contentToPrint: string = '';

    setContent(content: string): void {
        this.contentToPrint = content;
    }

    print(): void {
        const popupWin = window.open('', '_blank', 'width=600,height=600');

        if (popupWin) {
            popupWin.document.open();
            popupWin.document.write(`
          <html>
            <head>
            <title>Imprimir Pedido</title>
                <style>
                    body {
                    width: 57mm; /* Largura do papel */
                    height: 500mm; /* Altura do papel */
                    margin: 0;
                    padding: 0;
                    font-size: 8px;
                    }

                    .title {
                    font-size:10px;
                    font-family: 'Signika Negative', sans-serif;
                    }

                    span {
                    font-size:10px;
                    font-family: 'Martian Mono', monospace;
                    }
                </style>
                </head>
                <body onload="window.print();window.onafterprint=function(){window.close();}">
                ${this.contentToPrint}
                </body>
            </html>`
            );
            popupWin.document.close();
        }
    }
}
