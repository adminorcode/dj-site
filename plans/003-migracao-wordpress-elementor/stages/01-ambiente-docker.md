# Etapa 1 — Checkpoint e ambiente Docker

**Status:** Não iniciada  
**Dependência:** nenhuma  
**Critérios:** AC-01, AC-10

## Entregável

`wordpress/` sobe com um comando, ao lado do petshop, com WordPress, WooCommerce,
Elementor e Hello Elementor ativos.

## Tarefas

- [ ] Versionar o estado atual do plano 002 (hero no Next, evidências, testes),
  hoje só no working tree da branch `codex/002-direcao-visual-demo-3`.
  **Requer autorização do usuário para commit.**
- [ ] Criar a branch `codex/003-migracao-wordpress-elementor` a partir desse checkpoint.
- [ ] Copiar do `ecommerce-petshop` e adaptar `compose.yaml`, Dockerfile,
  `init-wordpress.sh`, `healthcheck-wordpress.sh`, `backup.sh`, `restore.sh`,
  `development.ini` e o serviço `node` (ver tabela em ARCHITECTURE.md).
- [ ] Fixar versões de Elementor e Hello Elementor (última estável no
  wordpress.org) e validar os zips no build, como o petshop faz.
- [ ] `.env.example` com portas 8889/8893 e credenciais apenas locais.
- [ ] `wordpress/package.json` com `bootstrap`, `up`, `down`, `wp`, `test:ui`.
- [ ] Plugin `scorpion-core` mínimo (cabeçalho e ativação) para o init ativar.
- [ ] Propor ao usuário as entradas novas de validação no `.specdev/project.json`.

## Critério de conclusão

`docker compose up -d --build --wait` passa; manifesto de versões gerado;
`http://localhost:8889` e `/wp-admin` respondem com o petshop rodando ao mesmo
tempo; backup e restore funcionam em volumes limpos.

## Evidências

Preencher ao executar.
