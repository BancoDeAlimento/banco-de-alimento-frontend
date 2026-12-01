import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';
import { SemInternet } from './compartilhado/componentes/sem-internet';

@Component({
  imports: [RouterOutlet, SemInternet],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  constructor() {
    const sw = inject(SwUpdate);
    // Quando sai uma versão nova do site, recarrega para a pessoa não ficar na antiga.
    if (sw.isEnabled) {
      sw.versionUpdates.subscribe((evento) => {
        if (evento.type === 'VERSION_READY') document.location.reload();
      });
    }
  }
}