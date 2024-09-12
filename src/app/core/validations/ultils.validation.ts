import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";
import { parseISO, isValid } from "date-fns";

export function ValidaData(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;

    const parsedDate = parseISO(control.value);

    if (isValid(parsedDate)) return null;

    return { dataInvalida: true };
  };
}

export function telefoneValidator(control: AbstractControl): ValidationErrors | null {
  const telefonePattern = /^\d{10,11}$/;
  if (control.value && !telefonePattern.test(control.value)) {
    return { telefoneInvalido: true };
  }

  return null;
}

export function emailValidator(control: AbstractControl): ValidationErrors | null {
  // Expressão regular para validar o formato do e-mail
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;

  if (control.value && !emailPattern.test(control.value)) {
    return { emailInvalido: true };
  }
  return null;
}

export function cepValidator(control: AbstractControl): ValidationErrors | null {
  // Expressão regular para validar CEP (CEP com ou sem hífen)
  const cepPattern = /^\d{5}-?\d{3}$/;

  if (control.value && !cepPattern.test(control.value)) {
    return { cepInvalido: true };
  }
  return null;
}

export function senhaValidator(control: AbstractControl): ValidationErrors | null {
  const senha = control.value as string;
  // Verifique se a senha contém pelo menos um caractere especial, uma letra e um número
  const caractereEspecial = /[!@#$%^&*(),.?":{}|<>]/;
  const letra = /[a-zA-Z]/;
  const numero = /[0-9]/;

  if (!caractereEspecial.test(senha) || !letra.test(senha) || !numero.test(senha) || senha.length < 6 || senha.length > 9) {
    return { senhaInvalida: true };
  }
  return null;
}

export function confirmarSenhaValidator(senhaControle: string, confirmarSenhaControle: string): ValidatorFn {
  return (formGroup: AbstractControl): ValidationErrors | null => {
    const senha = formGroup.get(senhaControle)?.value;
    const confirmarSenha = formGroup.get(confirmarSenhaControle)?.value;

    if (senha !== confirmarSenha) {
      return { senhasNaoCorrespondem: true };
    }

    return null;
  };
}

export function minValueValidator(min: number): ValidatorFn {
  return (control: any) => {
    const value = Number(control.value);
    return value >= min ? null : { minValue: true };
  };
}


