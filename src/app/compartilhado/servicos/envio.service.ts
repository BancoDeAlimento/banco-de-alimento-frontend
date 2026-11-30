import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export type MotivoDoErro =
  | 'sem-internet'
  | 'servidor'
  | 'muitas-tentativas'
  | 'documento-invalido'
  | 'dados-invalidos';

export class ErroDeEnvio extends Error {
  readonly motivo: MotivoDoErro;
  /** Erros por campo devolvidos pelo back: nome do campo da API → mensagem. */
  readonly erros: Record<string, string>;

  constructor(motivo: MotivoDoErro, mensagem?: string, erros: Record<string, string> = {}) {
    super(mensagem ?? motivo);
    this.motivo = motivo;
    this.erros = erros;
  }
}

/** Transforma o erro numa mensagem fácil de entender, dizendo o que fazer. */
export function mensagemDoErro(erro: unknown): { titulo: string; texto: string } {
  if (erro instanceof ErroDeEnvio && erro.motivo === 'sem-internet') {
    return {
      titulo: 'Você está sem internet',
      texto: 'Seus dados continuam na tela. Conecte-se à internet e toque em "Tentar de novo".',
    };
  }
  if (erro instanceof ErroDeEnvio && erro.motivo === 'muitas-tentativas') {
    return {
      titulo: 'Muitas tentativas seguidas',
      texto: 'Aguarde um minuto e toque em "Tentar de novo". Seus dados continuam aqui.',
    };
  }
  if (erro instanceof ErroDeEnvio && erro.motivo === 'documento-invalido') {
    return {
      titulo: 'CNPJ ou CPF inválido',
      texto:
        'Confira os números digitados no campo CNPJ ou CPF e tente de novo. Se não tiver o documento agora, pode deixar o campo em branco.',
    };
  }
  if (erro instanceof ErroDeEnvio && erro.motivo === 'dados-invalidos') {
    // O back escreve as mensagens para a pessoa ler. Quando a tela não tem como mostrar cada
    // uma no seu campo, elas aparecem aqui.
    const detalhes = Object.values(erro.erros);
    const motivo = detalhes.length > 0 ? detalhes.join(' ') : erro.message;
    return {
      titulo: 'Confira os dados',
      texto: `${motivo} Corrija e toque em "Tentar de novo".`,
    };
  }
  return {
    titulo: 'Não conseguimos enviar',
    texto:
      'O problema foi do nosso lado, não seu. Seus dados continuam aqui. Espere um pouco e toque em "Tentar de novo". Se continuar, procure o CRAS ou o Centro POP mais perto de você.',
  };
}

/**
 * Traduz os erros por campo do back (nomes da API) para os campos do formulário.
 * Devolve um objeto vazio quando o erro não é de validação ou nenhum campo é conhecido.
 */
export function errosDeCampo<C extends string>(
  erro: unknown,
  campos: Record<string, C>,
): Partial<Record<C, string>> {
  const resultado: Partial<Record<C, string>> = {};
  if (erro instanceof ErroDeEnvio && erro.motivo === 'dados-invalidos') {
    for (const [campoDaApi, mensagem] of Object.entries(erro.erros)) {
      const campo = campos[campoDaApi];
      if (campo) resultado[campo] = mensagem;
    }
  }
  return resultado;
}

/** Junta os erros da própria tela com os que o back devolveu. O erro da tela vem primeiro. */
export function juntarErros<T extends Record<string, string>>(
  locais: T,
  doBack: Partial<T>,
): T {
  const resultado: Record<string, string> = { ...locais };
  for (const campo of Object.keys(locais)) {
    resultado[campo] = locais[campo] || doBack[campo] || '';
  }
  return resultado as T;
}

type Tipo = 'pedido' | 'doacao' | 'entidade';

const ROTAS: Record<Tipo, string> = {
  pedido: '/api/pedidos',
  doacao: '/api/doacoes',
  entidade: '/api/entidades',
};

interface RespostaEnvio {
  codigoExibicao?: string; // só em /api/pedidos
  id?: number; // em /api/doacoes e /api/entidades
}

/** Formato de erro do back (ProblemDetail do Spring). */
interface ProblemaDoBack {
  detail?: string;
  status?: number;
  title?: string;
  /** Só nos erros de validação: nome do campo → mensagem. */
  erros?: Record<string, string>;
}

@Injectable({ providedIn: 'root' })
export class EnvioService {
  private http = inject(HttpClient);

  async enviar(tipo: Tipo, dados: unknown): Promise<string> {
    if (!navigator.onLine) throw new ErroDeEnvio('sem-internet');

    try {
      const resposta = await firstValueFrom(
        this.http.post<RespostaEnvio>(`${environment.apiUrl}${ROTAS[tipo]}`, dados),
      );
      return resposta.codigoExibicao ?? String(resposta.id ?? '');
    } catch (erro) {
      if (erro instanceof HttpErrorResponse) {
        if (erro.status === 429) {
          throw new ErroDeEnvio('muitas-tentativas');
        }
        if (erro.status === 400) {
          const problema = erro.error as ProblemaDoBack | null;
          if (problema?.detail?.startsWith('Documento inválido')) {
            throw new ErroDeEnvio('documento-invalido', problema.detail);
          }
          if (problema && (problema.erros || problema.detail)) {
            throw new ErroDeEnvio('dados-invalidos', problema.detail, problema.erros ?? {});
          }
        }
      }
      console.error('Falha ao enviar', tipo, erro);
      throw new ErroDeEnvio('servidor');
    }
  }
}
