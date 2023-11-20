import { Timestamp } from "firebase/firestore";

export function incluirHoraDate(dataPedido: string) {
    const dataHoraObj = new Date();
    const hora = String(dataHoraObj.getHours()).padStart(2, '0');
    const minuto = String(dataHoraObj.getMinutes()).padStart(2, '0');
    const segundo = String(dataHoraObj.getSeconds()).padStart(2, '0');
    return new Date(`${dataPedido}T${hora}:${minuto}:${segundo}`);
}

export function timeStampToDate(timestamp: Timestamp): string {
    if (timestamp) {
        const date = timestamp.toDate();
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();

        return `${year}-${month}-${day}`;
    }
    return "";
}

export function obterData(): string {
    const date = new Date();
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${year}-${month}-${day}`;
}