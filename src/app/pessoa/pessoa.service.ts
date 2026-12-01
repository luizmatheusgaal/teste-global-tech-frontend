import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { FiltroPessoa, PesoIdeal, Pessoa } from './pessoa.model';

@Injectable({
  providedIn: 'root',
})
export class PessoaService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8000/api/pessoas/';

  incluir(pessoa: Pessoa): Observable<Pessoa> {
    return this.http.post<Pessoa>(this.apiUrl, pessoa);
  }

  pesquisar(filtro: FiltroPessoa): Observable<Pessoa[]> {
    let params = new HttpParams();
    if (filtro.nome) {
      params = params.set('nome', filtro.nome);
    }
    if (filtro.cpf) {
      params = params.set('cpf', filtro.cpf);
    }
    return this.http.get<Pessoa[]>(this.apiUrl, { params });
  }

  alterar(pessoa: Pessoa): Observable<Pessoa> {
    return this.http.put<Pessoa>(this.apiUrl + pessoa.id + '/', pessoa);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(this.apiUrl + id + '/');
  }

  calcularPesoIdeal(id: number): Observable<PesoIdeal> {
    return this.http.get<PesoIdeal>(this.apiUrl + id + '/peso-ideal/');
  }
}
