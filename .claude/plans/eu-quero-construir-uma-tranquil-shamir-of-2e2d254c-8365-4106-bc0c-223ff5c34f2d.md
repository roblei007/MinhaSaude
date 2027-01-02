# MinhaSaúde: necessidades e features

## Context
Aplicação front-end de uso pessoal para acompanhar a saúde em uma linha do tempo, reunindo glicemia, peso e dados do relógio. Hoje essas informações ficam espalhadas entre exames e aplicativos, o que dificulta ver a evolução e levá-la ao médico. A pasta do projeto está vazia (projeto novo).

**Decisões já tomadas:** só você usa; celular primeiro; dados no navegador; relógio Motorola; glicemia vem de exames de laboratório; objetivos são glicemia, peso, atividade/sono e relatório ao médico.

## Necessidades
1. Registrar rápido, no celular, um exame ou uma pesagem.
2. Ver tudo em ordem cronológica e entender a tendência.
3. Comparar indicadores no mesmo período (ex.: peso e passos antes de um exame de HbA1c).
4. Trazer os dados do relógio sem digitar.
5. Acompanhar metas.
6. Gerar um resumo para a consulta.
7. Não perder os dados e mantê-los privados.

## Features

### Versão 1 (MVP): funciona só com registro manual
| Feature | Detalhe |
|---|---|
| Perfil e metas | Altura, peso-alvo, faixas de referência de glicemia definidas com seu médico |
| Exames de glicemia | Data, tipo (jejum, HbA1c, pós-sobrecarga), valor, unidade, laboratório, observação |
| Peso | Data e valor; IMC calculado; diferença para a meta |
| Linha do tempo | Todos os registros por data, com filtro por tipo e período; editar e excluir |
| Painel inicial | Último valor de cada indicador, tendência e gráficos |
| Backup | Exportar e restaurar um arquivo JSON; aviso quando o backup estiver antigo |
| PWA | Instalável no celular e funcionando offline |

### Versão 2: dados do relógio e consulta
- Importar CSV de passos, sono, frequência cardíaca e peso, com pré-visualização e sem duplicar registros.
- Gráficos diários e semanais de atividade e sono.
- Sobreposição de dois indicadores na mesma linha do tempo.
- Relatório por período para imprimir ou salvar em PDF.

### Depois
- Lembretes (pesagem, próximo exame).
- Anotações de eventos (medicação, mudança de dieta) marcadas nos gráficos.
- Anexar o PDF ou a foto do exame.
- Pressão arterial, medidas corporais, glicemia de ponta de dedo.
- Sincronização na nuvem.

**Fora do escopo:** diagnóstico ou recomendação médica.

## Mudança de 2027-01-01: login e dados na nuvem
Login multiusuário com Supabase Auth e Row Level Security. Substitui "só você usa" e "dados no navegador" das decisões acima. O Dexie só serve para enviar à conta os registros antigos. Offline, o app abre mas não carrega nem salva.

## Requisitos não funcionais
- Interface em português, datas e decimais no formato brasileiro.
- Cada usuário entra com e-mail e senha e acessa só os próprios dados, guardados no Supabase.
- Legível e fácil de tocar no celular.

## Risco principal: dados do relógio Motorola
Um site não lê o app Moto Watch nem o Health Connect (Android) diretamente. **Não confirmei** se o Moto Watch exporta arquivo ou sincroniza com o Health Connect. Caminho provável: Moto Watch → Health Connect → app de terceiros que gera CSV (ex.: Health Data Export) → importar no MinhaSaúde. Esse app de terceiros teria acesso aos seus dados de saúde.

**Antes da versão 2:** você confere nas configurações do Moto Watch se há Health Connect ou exportação e gera um arquivo de exemplo, que define o importador.

## Proposta técnica
- React + Vite + TypeScript.
- Dexie (IndexedDB) para os dados; Recharts para gráficos; PapaParse para CSV; `vite-plugin-pwa`.
- Relatório com CSS de impressão.
- Para instalar no celular, publicar em hospedagem estática com HTTPS; os dados continuam só no aparelho.

**Modelo de dados:** uma coleção de medições (`tipo`, `dataHora`, `valor`, `unidade`, `origem`: manual ou importado, `observação`), mais `perfil` e `metas`. Assim, um indicador novo não exige mudar a estrutura.

**Telas:** Início, Linha do tempo, Registrar, Importar, Relatório, Ajustes/Backup.

## Ordem de construção (versão 1)
1. Estrutura do projeto e camada de dados.
2. Registro de exames e peso.
3. Linha do tempo.
4. Painel e gráficos.
5. Metas, backup e PWA.

## Verificação
- Testes (Vitest) para IMC, ordenação, backup/restauração e, na versão 2, importação.
- No navegador, em tela de celular: registrar, editar, excluir, recarregar a página e conferir que os dados permanecem.
- Exportar o backup, limpar os dados e restaurar.
