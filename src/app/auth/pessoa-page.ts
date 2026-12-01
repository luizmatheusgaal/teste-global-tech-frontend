import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { PessoaForm } from '../pessoa/pessoa-form/pessoa-form';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-pessoa-page',
  imports: [PessoaForm],
  template: `
    <header class="topo">
      <span>Cadastro de Pessoas</span>
      <button type="button" (click)="sair()">Sair</button>
    </header>
    <app-pessoa-form />
  `,
  styles: `
    .topo {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 24px;
      background-color: #2c3e50;
      color: white;
      font-family: Arial, Helvetica, sans-serif;
    }

    button {
      padding: 6px 14px;
      border: none;
      border-radius: 4px;
      background-color: #e74c3c;
      color: white;
      cursor: pointer;
    }
  `,
})
export class PessoaPage {
  private auth = inject(AuthService);
  private router = inject(Router);

  sair(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
