# Segurança

Última atualização: 2026-12-16

Este documento registra as decisões de segurança, os controles existentes e as limitações conhecidas. Ele não afirma que o sistema é seguro: descreve o estado atual.

## Controles existentes

- Senhas com hash bcrypt (custo 12) e mínimo de 10 caracteres.
- Sessão por JWT (7 dias) em cookie `emberdesk_session` com `HttpOnly`, `SameSite=Lax` e `Secure` em produção; sem token em `localStorage`. Logout limpa o cookie. JWT com `tokenVersion`: trocar a senha ou desativar o usuário invalida todas as sessões anteriores.
- `protect` recusa usuário desativado e empresa inativa a cada requisição.
- Login com tempo de resposta equivalente para e-mail inexistente (comparação contra hash fictício).
- Cadastro público de empresas controlado por `ALLOW_COMPANY_REGISTRATION` (desligado por padrão) e sem empresa órfã em caso de falha.
- Matriz de gestão de usuários: super_admin gerencia admins e agentes; admin gerencia só agentes; ninguém desativa a si mesmo.
- Isolamento multi-tenant por campo `company` filtrado nas consultas, inclusive nas referências: cliente, ativo, responsável e agente informados no corpo precisam pertencer à empresa do usuário.
- Escopo do agente unificado (`src/utils/scope.js`): o agente só vê clientes vinculados a ele; sem vínculos, recebe listas vazias e 404 por id.
- Restrição por papel (`super_admin`, `admin`, `agent`) nas rotas administrativas.
- Validação com Zod de body, query e params em todas as rotas: campos desconhecidos são recusados, ObjectIds e tipos são verificados (bloqueia operadores como `$ne` vindos do cliente) e erros retornam 400 em formato padronizado (`message` e `errors[]`).
- Corpo JSON limitado a 100 KB (413 acima disso); JSON malformado retorna 400.
- Handler central de erros: respostas 500 genéricas, sem stack.
- Proteção CSRF: requisições que alteram dados exigem o cabeçalho `X-Requested-With: EmberDesk` (um site de terceiros não consegue enviá-lo sem preflight de CORS, que só passa para origens permitidas) e, quando há `Origin`, ela precisa estar em `CORS_ORIGINS`. A rota pública do token de ativo fica fora dessa regra porque não usa cookie.
- Cabeçalhos de segurança com Helmet (CSP padrão, `nosniff`, HSTS, sem `X-Powered-By`).
- Rate limit por IP: API em geral (300 req/15 min), login (10 falhas/15 min), cadastro de empresa (10/hora) e rota pública do token de ativo (60 req/15 min, corpo até 10 KB). Contadores em memória: reiniciam com o processo e não são compartilhados entre instâncias.
- Token do App Client por ativo: 256 bits aleatórios, exibido uma única vez (na criação ou ao regenerar), guardado só como hash SHA-256 (`select: false`, índice único). A rota pública aceita apenas campos conhecidos de especificação, com tipos e tamanhos limitados.
- `trust proxy` configurável por `TRUST_PROXY`, para o rate limit enxergar o IP real atrás do proxy da hospedagem.
- Log estruturado em JSON (método, caminho, status e duração). O caminho é saneado (sem query string; ids e tokens viram `:id`); o corpo da requisição, IPs, senhas e tokens nunca são registrados. Erros registram só nome e código, porque mensagens podem conter dados (ex.: chave duplicada com e-mail).
- `.env` ignorado pelo Git; `backend/.env.example` sem valores reais. As variáveis são validadas no boot (`JWT_SECRET` com pelo menos 32 caracteres, sem placeholders); a mensagem de erro cita só o nome da variável.
- Usuário do banco com papel `readWrite` restrito ao banco `emberdesk` (sem acesso a outros bancos do cluster).
- `GET /api/health` faz ping no banco e responde apenas `ok` ou `unavailable`.
- Busca de chamados: até 8 termos de no máximo 100 caracteres no total, com caracteres especiais escapados antes de virar expressão regular (sem injeção de padrão nem regex catastrófica vinda do usuário); a busca sempre roda dentro do filtro de empresa e de escopo do agente.
- Numeração de chamados por empresa com contador atômico (`$inc`) e índice único `(company, number)`.
- Categorias, responsável e ativo informados em um chamado são verificados na empresa do usuário; agente só pode ser responsável por chamados de clientes vinculados a ele.
- Versões de dependências fixadas (`save-exact`).

## Produção (Vercel)

- Frontend e API no mesmo domínio; a API roda como Vercel Function reaproveitando uma conexão por instância.
- Cabeçalhos do site estático em `vercel.json`: CSP restrita a `'self'` (estilos inline permitidos por causa de atributos `style`), `frame-ancestors 'none'`, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` e `Permissions-Policy`. HSTS é aplicado pela Vercel.
- O Atlas precisa aceitar `0.0.0.0/0` porque as funções não têm IP fixo; a proteção do banco passa a depender do usuário `readWrite` restrito e de uma senha longa.
- `JWT_SECRET` de produção diferente do de desenvolvimento, definido só no painel da Vercel.

## Histórico de incidentes

### 2026-12: `.env` e `node_modules` no histórico público

- O arquivo `backend/.env` (URI do MongoDB e `JWT_SECRET` de desenvolvimento) foi commitado duas vezes em um repositório público.
- Contenção: histórico reescrito para remover `backend/.env` e `backend/node_modules` de todos os commits.
- Os segredos expostos foram considerados comprometidos, pois a reescrita não desfaz a exposição anterior. O cluster antigo foi removido; um cluster novo foi criado com um usuário só com `readWrite` no banco `emberdesk`, e um novo `JWT_SECRET` foi gerado, ambos apenas no `.env` local.
- Dados afetados: apenas dados de teste.

## Limitações conhecidas

- Os testes cobrem autenticação, papéis, isolamento entre empresas (chamados, clientes, ativos, usuários e categorias), sessão, validação e fluxo de chamados, mas não substituem um pentest.
- Na Vercel, os limites de tentativas (rate limit) ficam na memória de cada instância e não são compartilhados; a proteção contra força bruta é mais fraca que num servidor único. Um armazenamento compartilhado (ex.: Redis) resolveria.
- A busca usa expressão regular sobre um campo desnormalizado; em volumes grandes ela pode ficar lenta e deverá migrar para um índice de texto.

## Plano de resposta a incidentes (rascunho)

1. Detectar: registrar data, origem e escopo.
2. Conter: rotacionar segredos e invalidar sessões.
3. Avaliar: quais dados e titulares foram afetados e qual o risco.
4. Comunicar: ANPD e titulares quando houver risco ou dano relevante (LGPD, art. 48), no prazo da regulamentação vigente.
5. Registrar e revisar: documentar a causa e as medidas preventivas.
