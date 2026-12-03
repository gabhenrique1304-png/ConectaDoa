# ConectaDoa

Sistema local de gestão de doações para ONGs, desenvolvido para o Projeto Integrador Extensionista II (ADS).

## Funcionalidades

- Cadastro de conta para doadores.
- Login com senha protegida por hash bcrypt.
- Login de administrador e controle de acesso por perfil.
- Token JWT nas rotas privadas.
- Registro de doações com vários itens e quantidades.
- Doador consulta apenas suas próprias doações.
- Administrador consulta doadores e todas as doações.
- Edição e exclusão de doadores (quando não possuem doações registradas).

## Requisitos

- Node.js 22 ou mais recente.
- Vite+ (`vp`), instalado conforme https://viteplus.dev/guide/.
- MySQL 8 ou MariaDB 10.6+.
- Visual Studio Code.

## Preparar o projeto

1. Abra a pasta `ConectaDoa` no Visual Studio Code.
2. No terminal do VS Code, instale as dependências:

   ```powershell
   vp install
   ```

3. No MySQL Workbench (ou outro cliente MySQL), execute primeiro `database/schema.sql` e depois `database/seed.sql`.
4. Copie o arquivo de exemplo:

   ```powershell
   Copy-Item .env.example .env
   ```

5. Abra `.env` e preencha a senha do seu MySQL em `DB_PASSWORD`. Troque `JWT_SECRET` por uma sequência aleatória longa (mínimo 24 caracteres). Não compartilhe esse arquivo.

6. Crie o usuário administrador:

   ```powershell
   vp run seed
   ```

   A conta inicial é `admin@conectadoa.com` com senha `Admin@12345`. Altere essa senha depois de entrar; não use essa senha em ambiente público.

## Iniciar o sistema

Abra dois terminais no VS Code, ambos na pasta do projeto.

Terminal 1 — API:

```powershell
vp run api
```

Terminal 2 — site:

```powershell
vp dev
```

Acesse http://localhost:5173.

## Como usar

- Administrador: entre com `admin@conectadoa.com` / `Admin@12345`.
- Doador: na tela inicial, selecione **Criar conta de doador**, preencha os dados e depois faça login.
- O doador registra doações e consulta apenas as próprias doações.
- O administrador consulta doadores e todas as doações e pode registrar uma doação vinculando-a a um doador cadastrado.

## Segurança

- Senhas são armazenadas com bcrypt, nunca em texto puro.
- Rotas privadas exigem JWT válido.
- `.env` contém segredos e não deve ser enviado ao GitHub.
- O projeto é um MVP acadêmico para execução local. Antes de uso real, implemente recuperação de senha, troca obrigatória da senha inicial e controles adicionais de produção.

## Estrutura

```text
database/   schema.sql e seed.sql
server/     API Express, autenticação e rotas
src/        interface web
```
