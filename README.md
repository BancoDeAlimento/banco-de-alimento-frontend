# Banco de Alimentos do Recife - Frontend

Interface web do projeto Banco de Alimentos do Recife, desenvolvida com Angular. Projeto final da Residência Porto Digital - SENAC com a Capgemini (3º período).

A API (Java + Spring Boot) fica em outro repositório: [banco-de-alimento-backend](https://github.com/BancoDeAlimento/banco-de-alimento-backend)

**Site publicado:** [https://banco-de-alimento-frontend.vercel.app](https://banco-de-alimento-frontend.vercel.app)

## Sobre o projeto

O Banco de Alimentos conecta quem tem alimentos para doar com quem precisa receber. A ideia é facilitar o cadastro das doações e o controle do que está disponível, evitando desperdício.

O frontend é o Banco de Alimentos do Recife: um serviço público ligado à Secretaria de Assistência Social e Combate à Fome. As telas foram pensadas para qualquer pessoa usar, com texto grande, botão "Ouvir" (leitura em voz alta) e aviso quando a internet cai.

## Funcionalidades

- [x] Tela de início, com as opções "Quero ajudar" e "Preciso de alimento"
- [x] Tela "Quero ajudar"
- [x] Formulário de doação ("Quero doar"), com validação dos campos e envio para a API
- [x] Cadastro de entidade, com validação dos campos (inclusive dos dígitos do CPF e do CNPJ) e envio para a API
- [x] Pedir alimento em 7 passos (nome, idade, pessoas, local, contato, documento e CadÚnico), com envio para a API
- [x] Tela "Pedido enviado", com código de atendimento devolvido pelo backend
- [x] Consulta de pedido pelo código de atendimento, por meio do endpoint disponibilizado pela API
- [x] Contador de alimentos movimentados, vindo da API
- [x] Caixa de consentimento da LGPD nos três formulários: sem marcar, o envio não é realizado
- [x] Mensagens de erro claras: sem internet, muitas tentativas, dados inválidos (no campo certo) e falha do servidor
- [x] Botão "Ouvir", que lê o texto da tela em voz alta
- [x] Faixa de aviso quando a internet cai
- [x] Páginas "Em breve" e "Página não encontrada"
- [x] PWA: aplicativo instalável, com manifesto e service worker
- [x] Layout de desktop: início, "Quero ajudar", "Preciso de alimento" e "Quero doar"
- [x] Layout de desktop dos passos do pedido, "Pedido enviado" e "Cadastro de entidade"

## Integrantes

| Nome              | Área     |
| ----------------- | -------- |
| Allany Dias       | Frontend |
| Vinícius Santiago | Frontend |
| Mayara Marina     | Frontend |
| Victoria Soares   | Backend  |
| Luis Gabriel      | Backend  |
| Filipe Gabriel    | Backend  |

## Tecnologias

| Tecnologia              | Versão                                             |
| ----------------------- | -------------------------------------------------- |
| Angular                 | 22.2.4 (Angular CLI 22.2.5)                        |
| @angular/service-worker | 22.2.4 (PWA)                                       |
| Node.js                 | 24 (LTS)                                           |
| npm                     | 11                                                 |
| TypeScript              | 6.0.3                                              |
| RxJS                    | 7.8.2                                              |
| Testes                  | Vitest 5.1.0, executado pelo `ng test`             |
| Backend                 | Java 21, Spring Boot 4.1.0 e Maven (Maven Wrapper) |
| Banco de dados          | H2 (banco em memória)                              |
| Hospedagem              | Vercel (frontend) e Render (backend)               |

## Pré-requisitos

- Node.js 24 (LTS). Para conferir, rode `node -v`.
- Angular CLI: `npm install -g @angular/cli`
- Git.
- Um backend para o frontend conversar: o publicado no Render ou o seu próprio, rodando em `http://localhost:8080`. Consulte as instruções no repositório do backend.

## Como rodar

```bash
git clone https://github.com/BancoDeAlimento/banco-de-alimento-frontend.git
cd banco-de-alimento-frontend
npm install
ng serve
```

Abra [http://localhost:4200](http://localhost:4200) no navegador.

Por padrão, o `ng serve` procura o backend em `http://localhost:8080`.

Para usar o backend publicado no Render, altere temporariamente o `apiUrl` em `src/environments/environment.development.ts` para:

```typescript
apiUrl: 'https://banco-de-alimento-backend.onrender.com'
```

**Não faça commit dessa alteração:** antes de commitar, rode:

```bash
git restore src/environments/environment.development.ts
```

O Render pode estar "dormindo". Se a primeira chamada demorar (até cerca de 1 minuto), é ele acordando.

### Portas usadas

| Porta | Uso                                           |
| ----- | --------------------------------------------- |
| 4200  | `ng serve` (desenvolvimento, sem PWA)         |
| 8080  | Backend Spring Boot, quando rodado localmente |
| 8081  | Build de produção, para testar o PWA          |

### Outros comandos

| Comando                 | Para que serve                             |
| ----------------------- | ------------------------------------------ |
| `ng build`              | Gera a versão de produção na pasta `dist/` |
| `ng test --watch=false` | Executa os testes uma vez                  |
| `ng test`               | Executa os testes e observa as mudanças    |

Antes de abrir um Pull Request, rode `ng build` e `ng test --watch=false`. Os dois precisam passar.

## Estrutura de pastas

```text
public/
├── icons/                          ícones do PWA, favicons e apple-touch-icon
└── manifest.webmanifest            manifesto do PWA
ngsw-config.json                    cache do service worker

src/
├── app/
│   ├── paginas/                    uma pasta por grupo de telas
│   │   ├── entrada/                início e quero-ajudar
│   │   ├── doacao/                 quero-doar e cadastro-entidade
│   │   ├── pedir-alimento/         fluxo de pedido em sete passos,
│   │   │                           pedido-enviado e pedido.service
│   │   └── erro/                   em-breve e nao-encontrada
│   ├── compartilhado/              componentes reutilizados
│   │   ├── componentes/
│   │   │   ├── layout/             estrutura das telas
│   │   │   ├── formulario/         campo-texto e grupo-opcoes
│   │   │   └── outros componentes compartilhados
│   │   ├── servicos/               envio, impacto e leitura em voz alta
│   │   └── utilitarios/            validação de telefone
│   ├── app.config.ts               configurações do app
│   ├── app.routes.ts               rotas
│   └── app.ts / app.html            componente raiz
├── environments/                   endereço da API por ambiente
├── index.html
└── styles.css                      cores, medidas e fontes globais
```

### Regras para o código

- Tela nova: em `paginas/`, na pasta do grupo dela.
- Algo que mais de uma tela usa: em `compartilhado/`.
- Imports por caminho relativo (`../../compartilhado/...`).
- Ao mover um arquivo, rode `ng build` para identificar imports desatualizados.
- Nomes sem repetição: a pasta representa o grupo e o arquivo representa a peça.
- CSS separado do TypeScript: cada componente possui seu próprio arquivo CSS, com `styleUrl`.
- CSS mobile first: o estilo base é o do celular e o desktop utiliza `@media (min-width: 64rem)`.

## Telas e rotas

As rotas ficam em `src/app/app.routes.ts`, carregadas sob demanda (`loadComponent`). Todas possuem título da aba no formato `Nome da tela | Banco de Alimentos do Recife`.

| Rota                                                    | Tela                        |
| ------------------------------------------------------- | --------------------------- |
| `/`                                                     | Início                      |
| `/quero-ajudar`                                         | Quero ajudar                |
| `/em-breve`                                             | Em breve                    |
| `/pedir-alimento/passo-1` até `/pedir-alimento/passo-7` | Fluxo de pedido de alimento |
| `/pedido-enviado`                                       | Confirmação do pedido       |
| `**`                                                    | Página não encontrada       |

As demais rotas de doação e cadastro de entidade estão definidas em `app.routes.ts`.

## PWA

O aplicativo é instalável e possui recursos de funcionamento offline.

- Manifesto: `public/manifest.webmanifest`
- Ícones: `public/icons/`
- Configuração de cache: `ngsw-config.json`
- Registro do service worker: `app.config.ts`, com `provideServiceWorker`.

O service worker só funciona no build de produção, não no `ng serve`.

Para testar:

```bash
ng build
npx http-server -p 8081 -c-1 dist/banco-de-alimento-frontend/browser
```

Abra [http://localhost:8081](http://localhost:8081).

No Chrome, em DevTools → Aplicativo, confira o manifesto e o service worker. A instalação no celular exige HTTPS.

## Ambientes

O endereço da API fica em `src/environments/`.

| Arquivo                      | Quando é usado               | `apiUrl`                                         |
| ---------------------------- | ---------------------------- | ------------------------------------------------ |
| `environment.development.ts` | `ng serve`                   | `http://localhost:8080`                          |
| `environment.ts`             | `ng build` (produção/Vercel) | `https://banco-de-alimento-backend.onrender.com` |

Não coloque senhas, tokens ou chaves nesses arquivos, pois eles são enviados ao repositório.

## Como o frontend se comunica com o backend

O frontend chama a API utilizando o `HttpClient` do Angular (`provideHttpClient()` em `app.config.ts`).

Os envios passam pelo `EnvioService` (`compartilhado/servicos/envio.service.ts`) e o contador utiliza o `ImpactoService`.

### Endpoints integrados

| Tela                                        | Método e endpoint           | Situação          |
| ------------------------------------------- | --------------------------- | ----------------- |
| Início (contador de alimentos movimentados) | `GET /api/impacto`          | Integrado         |
| Quero doar                                  | `POST /api/doacoes`         | Integrado         |
| Cadastro de entidade                        | `POST /api/entidades`       | Integrado         |
| Pedir alimento (passo 7)                    | `POST /api/pedidos`         | Integrado         |
| Consultar pedido pelo código                | `GET /api/pedidos/{codigo}` | Disponível na API |

No envio do pedido, a tela "Pedido enviado" apresenta o código de atendimento devolvido pelo backend.

### Formato dos dados

Os nomes dos campos e os valores aceitos seguem o contrato descrito no README do backend.

No cadastro de entidade, são utilizados campos como:

- `nome`
- `tipo` (`OSC` ou `COZINHA_SOLIDARIA`)
- `documento` (CNPJ ou CPF, opcional)
- `contato`
- `bairro`
- `anoInicio`
- `descricaoAtividades`
- `consentimentoLgpd`

Os três formulários enviam `consentimentoLgpd` com o valor marcado pela pessoa. O backend recusa o envio se o valor não for `true`.

No pedido, a conversão das respostas da tela para os valores da API fica em `PedidoService.corpoDoPedido`. Por exemplo:

- "5+" é convertido para `5`.
- "18 a 59 anos" é convertido para `DE_18_A_59`.
- As demais opções também são convertidas para os valores esperados pelo backend.

### Banco de dados H2

O backend utiliza o banco de dados H2 em memória.

Configuração utilizada no perfil de produção:

```properties
spring.datasource.url=jdbc:h2:mem:bancoalimentos;DB_CLOSE_DELAY=-1
spring.datasource.username=sa
spring.datasource.password=
spring.jpa.hibernate.ddl-auto=update
```

O H2 em memória foi mantido para a demonstração e entrega do projeto.

**Comportamento importante:**

- Os pedidos, doações e demais dados são armazenados em memória durante a execução do backend.
- A configuração `DB_CLOSE_DELAY=-1` mantém o banco disponível enquanto a JVM estiver ativa.
- Quando o processo Java é encerrado ou reiniciado, os dados armazenados em memória são perdidos.
- Um novo deploy ou reinicialização do serviço pode fazer com que os dados anteriores deixem de estar disponíveis.
- A configuração `spring.jpa.hibernate.ddl-auto=update` atualiza a estrutura das tabelas, mas não garante a preservação dos registros após o encerramento da aplicação.

Portanto, o H2 atende à demonstração e aos testes do fluxo da aplicação, mas não oferece persistência permanente dos dados no ambiente publicado.

### Consulta de pedidos

A API disponibiliza a consulta de um pedido pelo código de atendimento:

```http
GET /api/pedidos/{codigo}
```

Exemplo de resposta:

```json
{
  "codigo": "62H87UX7",
  "status": "RECEBIDO",
  "pontoRetirada": null,
  "atualizadoEm": "2026-12-01T19:04:41.986127Z"
}
```

A consulta permite verificar se o pedido foi localizado pelo código informado.

A disponibilidade do pedido depende de o registro ainda estar presente no banco H2 em memória. Após reinicialização do backend, os registros anteriores não são preservados.

### Como a tela trata as respostas

| Resposta da API                | O que a pessoa vê                                                                        |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| `201`                          | Tela de confirmação ("Oferta enviada" ou "Pré-cadastro enviado")                         |
| `400` com erros por campo      | A mensagem do backend aparece dentro do campo correspondente                             |
| `400` com "Documento inválido" | Mensagem no campo CNPJ ou CPF, com orientação para conferir o número ou deixar em branco |
| `400` sem campos               | "Confira os dados", com o texto devolvido pelo backend                                   |
| `429`                          | "Muitas tentativas seguidas", pedindo para aguardar um minuto                            |
| Sem internet                   | "Você está sem internet", com os dados mantidos na tela                                  |
| Outros erros                   | "Não conseguimos enviar", com os dados mantidos e opção de tentar novamente              |

### CORS

O navegador só aceita a resposta se o backend liberar a origem do frontend.

A variável `APP_CORS_ALLOWED_ORIGIN` do backend deve conter as origens autorizadas, separadas por vírgula, sem espaços e sem barra no final.

Origens utilizadas:

```text
https://banco-de-alimento-frontend.vercel.app,http://localhost:4200
```

## Pendências conhecidas

- O passo 6 do pedido pergunta se a pessoa tem documento, sem solicitar o número. Por isso, CPF e NIS não são enviados (a API aceita sem eles).
- Quem escolhe "deixem recado" no passo 5 não informa o nome do CRAS ou da entidade. O pedido vai com o texto "CRAS ou entidade mais próxima" e o tipo `RECADO_CRAS_ENTIDADE`.
- Falta uma tela própria para acompanhar o pedido pelo código, embora a API disponibilize `GET /api/pedidos/{codigo}`.
- O banco H2 em memória não mantém os dados após reinicialização do backend.
- `href="#contato"` em "Contato e endereço" é provisório (falta a página de contato).
- "Sou produtor rural" e "Conhecer o Banco" levam para `/em-breve`.

## Como contribuir

### Branches

- A `main` é protegida: ninguém dá push direto nela.
- Nome da branch: `bda-<número do card>-<função>`, tudo minúsculo e separado por hífen.
  - Exemplo: `bda-21-integra-envio`
- Uma branch por card do Jira. Depois do merge, a branch pode ser apagada.
- O Pull Request da branch do card vai para a `develop`. Da `develop`, o código segue para a `main` em outro Pull Request.

### Commits

Sempre em português, no formato `tipo: o que foi feito`.

| Tipo    | Quando usar         | Exemplo                                         |
| ------- | ------------------- | ----------------------------------------------- |
| `feat:` | Funcionalidade nova | `feat: integra formulário de doação com a api`  |
| `fix:`  | Correção de erro    | `fix: corrige o foco do campo de telefone`      |
| `docs:` | Documentação        | `docs: atualiza readme com a integração da api` |

Depois dos dois pontos, tudo minúsculo, com o verbo no presente e mensagem curta.

### Atualizar o local com o remoto

Sempre puxar as atualizações do remoto antes de começar a trabalhar e antes de abrir o PR:

```bash
git fetch --all
git checkout develop
git pull
git checkout bda-21-integra-envio
git merge develop
```

### Pull Request

O título segue o mesmo padrão dos commits.

Exemplo:

`feat: integra formulário de doação com a api`

A descrição segue este modelo:

```markdown
## O que foi feito
(Explique em poucas linhas)

## Card do Jira
BDA-

## Como testar
(Passo a passo curto para conferir)

## Checklist
- [ ] Atualizei minha branch com a develop
- [ ] O projeto roda sem erro (ng build e ng test --watch=false)
- [ ] Os commits seguem o padrão em português
- [ ] Atualizei o README, se mudei endpoint ou tela
```
