/**
 * Validação de CPF e CNPJ no navegador, no mesmo critério do backend (DocumentoUtil).
 * O CNPJ novo (a partir de julho de 2026) pode ter letras nas 12 primeiras posições.
 */

const PESOS_CNPJ_1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_CNPJ_2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/** Tira pontuação e espaços e deixa em maiúsculo. */
export function normalizarDocumento(valor: string): string {
  return valor.replace(/[^0-9A-Za-z]/g, '').toUpperCase();
}

function todosIguais(texto: string): boolean {
  return new Set(texto).size === 1;
}

function digitoCpf(cpf: string, quantidade: number): number {
  let soma = 0;
  for (let i = 0; i < quantidade; i++) {
    soma += Number(cpf[i]) * (quantidade + 1 - i);
  }
  const resto = (soma * 10) % 11;
  return resto === 10 ? 0 : resto;
}

function digitoCnpj(cnpj: string, pesos: number[]): number {
  let soma = 0;
  for (let i = 0; i < pesos.length; i++) {
    // Letra A vale 17, B vale 18... (código do caractere menos 48), como no backend.
    soma += (cnpj.charCodeAt(i) - 48) * pesos[i];
  }
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

/** Recebe o documento já normalizado. */
export function cpfValido(normalizado: string): boolean {
  if (!/^\d{11}$/.test(normalizado) || todosIguais(normalizado)) return false;
  return (
    digitoCpf(normalizado, 9) === Number(normalizado[9]) &&
    digitoCpf(normalizado, 10) === Number(normalizado[10])
  );
}

/** Recebe o documento já normalizado. */
export function cnpjValido(normalizado: string): boolean {
  if (!/^[0-9A-Z]{12}\d{2}$/.test(normalizado) || todosIguais(normalizado)) return false;
  return (
    digitoCnpj(normalizado, PESOS_CNPJ_1) === Number(normalizado[12]) &&
    digitoCnpj(normalizado, PESOS_CNPJ_2) === Number(normalizado[13])
  );
}

/** O documento é opcional: campo vazio é válido. Preenchido, precisa ser um CPF ou CNPJ válido. */
export function documentoValido(valor: string): boolean {
  if (valor.trim() === '') return true;
  const normalizado = normalizarDocumento(valor);
  return cpfValido(normalizado) || cnpjValido(normalizado);
}

/** Mensagem para mostrar no campo. Devolve texto vazio quando está tudo certo. */
export function mensagemDoDocumento(valor: string): string {
  if (valor.trim() === '') return '';
  const tamanho = normalizarDocumento(valor).length;
  if (tamanho !== 11 && tamanho !== 14) {
    return 'Digite os 11 números do CPF ou os 14 caracteres do CNPJ.';
  }
  return documentoValido(valor)
    ? ''
    : 'Esse CPF ou CNPJ não confere. Confira os números ou deixe em branco.';
}
