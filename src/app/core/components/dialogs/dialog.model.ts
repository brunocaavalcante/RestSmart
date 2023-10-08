export interface DialogData {
    title: string;
    description?: string;
    okButton?: string;
    cancelButton?: string;
    type?: DialogType;
}

export enum DialogType {
    Aviso,
    Erro,
    Sucesso
}