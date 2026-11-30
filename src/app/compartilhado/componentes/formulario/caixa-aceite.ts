import { Component, input, model } from '@angular/core';

/**
 * Caixa de aceite (checkbox) com mensagem de erro. Serve para o consentimento da LGPD.
 * O texto vai dentro da tag.
 * Uso: <app-caixa-aceite campoId="consentimento" [(valor)]="aceitou" [erro]="erroDoAceite()">
 *        Concordo que usem meus dados para ...
 *      </app-caixa-aceite>
 */
@Component({
  selector: 'app-caixa-aceite',
  templateUrl: './caixa-aceite.html',
  styleUrl: './caixa-aceite.css',
})
export class CaixaAceite {
  readonly campoId = input.required<string>();
  readonly erro = input('');

  readonly valor = model(false);

  protected alternar(evento: Event): void {
    this.valor.set((evento.target as HTMLInputElement).checked);
  }
}
