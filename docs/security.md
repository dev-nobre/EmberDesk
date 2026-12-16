# Segurança

Última atualização: 2026-12-16

Este documento registra as decisões de segurança, os controles existentes e as limitações conhecidas. Ele não afirma que o sistema é seguro: descreve o estado atual.

## Controles existentes

- Senhas com hash bcrypt (custo 10).
- Autenticação por JWT (7 dias) no cabeçalho `Authorization: Bearer`.
- Isolamento multi-tenant por campo `company` filtrado nas consultas.
- Restrição por papel (`super_admin`, `admin`, `agent`) nas rotas administrativas.
- Respostas de erro 500 genéricas, sem stack.
- `.env` ignorado pelo Git; `backend/.env.example` sem valores reais.
- Versões de dependências fixadas (`save-exact`).

## Histórico de incidentes

### 2026-12: `.env` e `node_modules` no histórico público

- O arquivo `backend/.env` (URI do MongoDB e `JWT_SECRET` de desenvolvimento) foi commitado duas vezes em um repositório público.
- Contenção: histórico reescrito para remover `backend/.env` e `backend/node_modules` de todos os commits.
- Os segredos devem ser considerados comprometidos, pois a reescrita não desfaz a exposição anterior. Ação pendente: trocar a senha do usuário do Atlas (criando um usuário só com `readWrite` no banco do app) e gerar um novo `JWT_SECRET`.
- Dados afetados: apenas dados de teste.

## Limitações conhecidas

- Sem validação de entrada, rate limit ou cabeçalhos de segurança (Helmet).
- Token de sessão em `localStorage` (exposto a XSS).
- `POST /auth/register` é público e não atômico.
- Escopo do agente incompleto em algumas rotas e referências cruzadas entre empresas não validadas (ver plano de endurecimento).
- `clientToken` de ativos guardado em texto puro.
- Driver MongoDB incluído no Mongoose 8 com vulnerabilidades conhecidas; corrigido apenas no Mongoose 9.
- Testes automatizados ainda cobrem só a base (autenticação, papéis e isolamento simples).

## Plano de resposta a incidentes (rascunho)

1. Detectar: registrar data, origem e escopo.
2. Conter: rotacionar segredos e invalidar sessões.
3. Avaliar: quais dados e titulares foram afetados e qual o risco.
4. Comunicar: ANPD e titulares quando houver risco ou dano relevante (LGPD, art. 48), no prazo da regulamentação vigente.
5. Registrar e revisar: documentar a causa e as medidas preventivas.
