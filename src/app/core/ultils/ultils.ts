export function getDataAtualBrasilia(): Date {
    const dataHoraObj = new Date();
    const dia = String(dataHoraObj.getDate()).padStart(2, '0');
    const mes = String(dataHoraObj.getMonth() + 1).padStart(2, '0');
    const ano = dataHoraObj.getFullYear();
    const hora = String(dataHoraObj.getHours()).padStart(2, '0');
    const minuto = String(dataHoraObj.getMinutes()).padStart(2, '0');
    const segundo = String(dataHoraObj.getSeconds()).padStart(2, '0');
    return new Date(`${ano}-${mes}-${dia}T${hora}:${minuto}:${segundo}`);
}