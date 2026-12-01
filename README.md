# Cadastro de Pessoa - Frontend

Client em Angular 21 da prova técnica (Pessoa: Incluir, Alterar, Excluir, Pesquisar e Peso Ideal).
O server é feito em Django e fica em um projeto separado.

## Requisitos

- Node.js 22.12+ (ou 20.19+)
- npm

## Como rodar

```bash
npm install
npm start
```

Abrir http://localhost:4200

O frontend espera o server Django em `http://localhost:8000` (o Django precisa liberar CORS para `http://localhost:4200`).

## Testes

```bash
npm test -- --watch=false
```

Os testes usam Vitest + jsdom (não precisa de navegador).

## Contrato da API (Django)

Base: `http://localhost:8000/api/`

### Autenticação JWT

| Ação    | Método | URL                 | Corpo / Resposta                           |
|---------|--------|---------------------|--------------------------------------------|
| Entrar  | POST   | `/api/auth/login/`  | envia `{ "username": "ana", "password": "..." }`; retorna `{ "access": "<jwt>" }` |

O token de acesso é guardado em `sessionStorage` e enviado nas chamadas à API como `Authorization: Bearer <jwt>`. Respostas `401` apagam o token e redirecionam para `/login`. Sair apaga o token localmente. Endpoints protegidos devem rejeitar tokens inválidos ou expirados.

### Pessoas

Base: `http://localhost:8000/api/pessoas/`

| Ação        | Método | URL                         | Corpo / Parâmetros                |
|-------------|--------|-----------------------------|-----------------------------------|
| Incluir     | POST   | `/api/pessoas/`             | JSON da pessoa                    |
| Pesquisar   | GET    | `/api/pessoas/?nome=&cpf=`  | filtros opcionais                 |
| Alterar     | PUT    | `/api/pessoas/{id}/`        | JSON da pessoa                    |
| Excluir     | DELETE | `/api/pessoas/{id}/`        | -                                 |
| Peso Ideal  | GET    | `/api/pessoas/{id}/peso-ideal/` | resposta: `{ "peso_ideal": 57.77 }` |

JSON da pessoa:

```json
{
  "id": 1,
  "nome": "Maria",
  "data_nasc": "1995-02-20",
  "cpf": "98765432100",
  "sexo": "F",
  "altura": 1.65,
  "peso": 60
}
```

## Funcionamento da tela

- **Incluir**: valida o formulário e envia para o server.
- **Pesquisar**: busca pelo nome e/ou CPF preenchidos e mostra uma tabela com o resultado.
- Clicando em uma linha da tabela a pessoa fica selecionada e o formulário é preenchido.
- **Alterar**, **Excluir** e **Peso Ideal** só ficam habilitados depois de selecionar uma pessoa da pesquisa.
- **Peso Ideal**: o cálculo é feito no server e o resultado aparece em uma popup.
