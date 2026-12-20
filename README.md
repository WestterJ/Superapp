# Minha Central Premium

Aplicação estática para GitHub Pages, com autenticação Supabase e cadastro de atalhos sincronizado na tabela `public.central_apps`.

## Arquivos
- `index.html`: interface e formulário de autenticação.
- `style.css`: identidade visual responsiva.
- `app.js`: login/cadastro Supabase, leitura e gravação dos atalhos.
- `.nojekyll`: desativa processamento Jekyll no GitHub Pages.

## Configuração Supabase
O `app.js` contém o Project URL e a chave pública publishable. É apropriado usar uma chave pública no navegador desde que as políticas RLS estejam habilitadas e corretamente configuradas. Nunca colocar uma `service_role` ou secret key no frontend.

A tabela esperada é `public.central_apps`, com `id`, `user_id`, `name`, `description`, `url`, `icon`, `color`, `active` e `created_at`. A tabela deve ter RLS habilitado e políticas para que usuários autenticados leiam, insiram, atualizem e excluam apenas registros com `user_id = auth.uid()`.

## Publicação
Envie os cinco arquivos diretamente à raiz do repositório GitHub Pages, substituindo os arquivos anteriores. Depois aguarde a publicação e atualize a página. Ao criar uma conta, o Supabase pode exigir confirmação por e-mail, dependendo das configurações de Auth do projeto.

## Observações
- O projeto Supabase é compartilhado com outros aplicativos, mas os registros desta aplicação ficam na tabela separada `central_apps`.
- Os links dos aplicativos são salvos na nuvem por usuário autenticado.
- O login é independente dos logins dos outros aplicativos; não há SSO nesta versão.
- Se já havia atalhos guardados no mesmo navegador, os links locais válidos podem ser migrados para a conta na primeira carga se a tabela ainda estiver vazia.

## v1.1.0 — base comum (15/12/2026)
- Visual da família de apps (westterj.github.io/core): menu lateral marinho, destaque dourado, fonte Inter, ícones desenhados (os emojis salvos nos cartões viram ícones da família), tema claro/escuro.
- Login no modelo comum. Novas opções de ícone (Compras, Escola) e de cor (verde-azulado, laranja) para os cartões, combinando com os apps.
- Novo `layout.js`; `style.css` refeito sobre os tokens. `app.js` e a tabela `central_apps` não mudaram.

## v1.2.0 — login compartilhado (17/12/2026)
- Configurações explica que os apps do mesmo endereço usam a mesma conta e que cada um mantém sua tela de entrada.
- "Sair" pede confirmação e desconecta só este navegador (scope local), sem derrubar a sessão nos outros aparelhos.

## v1.3.0 — painel "Uso da IA" (19/12/2026)
- Menu "Uso da IA", visível só para o administrador da Central (`central_is_admin`).
- Números do período (7, 30 ou 90 dias), limite das últimas 24 h por conta, gráfico por dia, uso por app e por tipo, e as 40 últimas chamadas.
- Dados da função `central_ia_painel` (tabela `ai_eventos`); a tela só lê, não grava nada.

## v1.3.1 — 19/12/2026
- Confirmações de sair e de excluir atalho na janela do design comum (core/js/dialogs.js).

## v1.4.0 — 19/12/2026
- Gerenciar aplicativos: botão "Aplicar padrão da família". Corrige links com maiúscula/minúscula errada (ex.: /Planner/ dava erro), ajusta ícone e cor de cada app da família, adiciona os que faltam e mostra tudo antes de aplicar. Os nomes dados pela pessoa são mantidos.
- Central vazia: "Adicionar os apps da família".

## v1.4.1 — 20/12/2026
- Criar conta exige senha de no mínimo 8 caracteres; entrar continua aceitando as senhas atuais.
