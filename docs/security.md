# Segurança

Última atualização: 2026-12-16

Este documento registra as decisões de segurança, os controles existentes e as limitações conhecidas. Ele não afirma que o sistema é seguro: descreve o estado atual.

## Controles existentes

- Senhas com hash bcrypt (custo 12) e mínimo de 10 caracteres.
- Autenticação por JWT (7 dias) no cabeçalho `Authorization: Bearer`, com `tokenVersion`: trocar a senha ou desativar o usuário invalida todas as sessões anteriores.
- `protect` recusa usuário desativado e empresa inativa a cada requisição.
- Login com tempo de resposta equivalente para e-mail inexistente (comparação contra hash fictício).
- Cadastro público de empresas controlado por `ALLOW_COMPANY_REGISTRATION` (desligado por padrão) e sem empresa órfã em caso de falha.
- Matriz de gestão de usuários: super_admin gerencia admins e agentes; admin gerencia só agentes; ninguém desativa a si mesmo.
- Isolamento multi-tenant por campo `company` filtrado nas consultas, inclusive nas referências: cliente, ativo, responsável e agente informados no corpo precisam pertencer à empresa do usuário.
- Escopo do agente unificado (`src/utils/scope.js`): o agente só vê clientes vinculados a ele; sem vínculos, recebe listas vazias e 404 por id.
- Restrição por papel (`super_admin`, `admin`, `agent`) nas rotas administrativas.
- Validação com Zod de body, query e params em todas as rotas: campos desconhecidos são recusados, ObjectIds e tipos são verificados (bloqueia operadores como `$ne` vindos do cliente) e erros retornam 400 em formato padronizado (`message` e `errors[]`).
- Corpo JSON limitado a 100 KB (413 acima disso); JSON malformado retorna 400.
- Handler central de erros: respostas 500 genéricas, sem stack; o log registra só nome e mensagem do erro, nunca o corpo da requisição.
- `.env` ignorado pelo Git; `backend/.env.example` sem valores reais.
- Versões de dependências fixadas (`save-exact`).

## Histórico de incidentes

### 2026-12: `.env` e `node_modules` no histórico público

- O arquivo `backend/.env` (URI do MongoDB e `JWT_SECRET` de desenvolvimento) foi commitado duas vezes em um repositório público.
- Contenção: histórico reescrito para remover `backend/.env` e `backend/node_modules` de todos os commits.
- Os segredos devem ser considerados comprometidos, pois a reescrita não desfaz a exposição anterior. Ação pendente: trocar a senha do usuário do Atlas (criando um usuário só com `readWrite` no banco do app) e gerar um novo `JWT_SECRET`.
- Dados afetados: apenas dados de teste.

## Limitações conhecidas

- Sem rate limit nem cabeçalhos de segurança (Helmet).
- Token de sessão em `localStorage` (exposto a XSS).
- `clientToken` de ativos guardado em texto puro.
- Testes automatizados ainda cobrem só a base (autenticação, papéis e isolamento simples).

## Plano de resposta a incidentes (rascunho)

1. Detectar: registrar data, origem e escopo.
2. Conter: rotacionar segredos e invalidar sessões.
3. Avaliar: quais dados e titulares foram afetados e qual o risco.
4. Comunicar: ANPD e titulares quando houver risco ou dano relevante (LGPD, art. 48), no prazo da regulamentação vigente.
5. Registrar e revisar: documentar a causa e as medidas preventivas.
