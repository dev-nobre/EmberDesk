# Privacidade e proteção de dados

> Rascunho técnico. Antes de qualquer uso comercial, este documento e os textos legais derivados dele devem ser revisados por um profissional de proteção de dados.

Última atualização: 2026-12-16

## Escopo

Este documento registra quais dados pessoais o EmberDesk trata, por quê, onde ficam e por quanto tempo, em linha com a LGPD (Lei 13.709/2018) e, onde aplicável, com os princípios do GDPR.

## Papéis (pendente de decisão)

- Controlador e operador por tratamento: a definir (dono do EmberDesk, cada empresa de TI cliente, ou divisão entre ambos).
- Canal de contato do titular: a definir.

## Inventário de dados

| Dado                                                                                                 | Finalidade                        | Base legal (rascunho)             | Onde fica                                                           | Retenção                                                          | Compartilhamento                  |
| ---------------------------------------------------------------------------------------------------- | --------------------------------- | --------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------- |
| Conta da equipe: nome, e-mail, hash da senha (bcrypt), papel, vínculos com clientes, status, datas   | Autenticação e controle de acesso | Execução de contrato (art. 7º, V) | MongoDB (coleção `users`)                                           | Enquanto a conta existir; anonimização após desativação a definir | Operador de banco (MongoDB Atlas) |
| Contato do cliente: nome, e-mail, telefone                                                           | Contato sobre chamados            | Execução de contrato (art. 7º, V) | MongoDB (`customers`)                                               | Enquanto o cliente estiver ativo                                  | MongoDB Atlas                     |
| Chamados: título, descrição e comentários em texto livre, solicitante, responsável, avaliação, datas | Prestação do suporte              | Execução de contrato (art. 7º, V) | MongoDB (`tickets`)                                                 | A definir                                                         | MongoDB Atlas                     |
| Ativos: nome, número de série, MAC, usuário da máquina (texto livre), especificações                 | Gestão de inventário de TI        | Legítimo interesse (art. 7º, IX)  | MongoDB (`assets`)                                                  | Enquanto o ativo existir                                          | MongoDB Atlas                     |
| Registros técnicos: IP e user-agent                                                                  | Segurança e diagnóstico           | Legítimo interesse (art. 7º, IX)  | Logs da hospedagem (o código atual não grava log de acesso próprio) | A definir (ver Marco Civil, art. 15)                              | Hospedagem                        |

Observações:

- Campos de texto livre (descrição de chamado, comentários, `assignedTo` do ativo) podem conter dados pessoais ou sensíveis digitados pelo usuário. A interface deverá orientar a não incluir senhas nem dados sensíveis.
- Cada chamado guarda uma cópia normalizada (sem acentos, minúscula) do título, da descrição e dos nomes do cliente, do solicitante e da categoria, usada só na busca (`searchText`, nunca devolvida pela API). Ela é refeita quando esses nomes mudam; a anonimização futura de um titular precisa refazê-la também.
- O MongoDB Atlas provavelmente hospeda os dados fora do Brasil: avaliar transferência internacional (art. 33). Provedor e região: a definir.

## Cookies e armazenamento no navegador

| Item                | Tipo   | Finalidade                                                                 | Duração                                             | Essencial |
| ------------------- | ------ | -------------------------------------------------------------------------- | --------------------------------------------------- | --------- |
| `emberdesk_session` | Cookie | Sessão autenticada (JWT; `HttpOnly`, `SameSite=Lax`, `Secure` em produção) | Até fechar o navegador, ou 7 dias com "Remember me" | Sim       |

- `localStorage`: apenas `emberdesk_language` (`en` ou `pt`), gravada somente quando o usuário escolhe o idioma; não identifica ninguém e serve só para lembrar a preferência pedida (funcionalidade solicitada pelo usuário, sem consentimento adicional). Sem escolha, o idioma vem do navegador e nada é gravado. As chaves antigas `emberdesk_token` e `emberdesk_user` são apagadas ao abrir o app.
- `sessionStorage`: nenhum dado.
- Scripts, fontes, CDNs de terceiros e analytics: nenhum.
- Como só existe o cookie essencial, não há banner de consentimento. O cookie deve constar da Política de Cookies. Qualquer item não essencial futuro exigirá consentimento prévio.

## Pendências

- Definir controlador, canal do titular, região dos provedores e prazos de retenção.
- Publicar Política de Privacidade, Política de Cookies e Termos de Uso.
- Fluxos de direitos do titular (acesso, correção, exportação e anonimização).
