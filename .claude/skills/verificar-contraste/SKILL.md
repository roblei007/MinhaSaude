---
name: verificar-contraste
description: Verifica o contraste (WCAG AA) de tudo o que foi alterado visualmente no projeto. Use SEMPRE que criar ou alterar layout, estilos, cores, arquivos CSS, componentes com JSX ou estilos, gráficos, ícones ou temas claro/escuro, independentemente do tamanho da mudança ou se foi solicitado.
---

# Verificar contraste

Uma mudança visual só está pronta quando o que ela afetou continua legível. Faça esta verificação antes de dizer que terminou.

## 1. Listar o que foi afetado

Considere o efeito, não só as linhas editadas:

- Mudou uma variável (`--texto`, `--cor`, `--fundo`...): todo seletor que a usa foi afetado. Procure com Grep.
- Mudou um fundo: todo texto, ícone e borda sobre ele foi afetado.
- Mudou layout: algum elemento pode ter passado a ficar sobre outro fundo, ou o texto pode ter ficado menor (e exigir 4,5:1).

Cores do projeto ficam em `src/estilo.css`, mas também em `src/componentes/Grafico.tsx` (linhas, referências e rótulos do SVG), `index.html` e `vite.config.ts` (`theme_color`, `background_color`). O Recharts ainda usa cores padrão próprias (eixos, grade, tooltip) que não aparecem no código e contam do mesmo jeito.

## 2. Montar os pares e os estados

1. Para cada elemento afetado, anote a cor da frente e o fundo que realmente aparece atrás.
2. Verifique cada tema separadamente.
3. Para cada tema, anote os estados existentes: normal, hover, foco, ativo/selecionado (`aria-pressed`, `aria-current`), desabilitado, erro, sucesso e placeholder.

Temas: se houver tema escuro (`prefers-color-scheme`, `data-tema`, classe), verifique claro e escuro separadamente. Uma cor fixa (como `#fff` em um `input`) que não muda com o tema é a falha mais comum.

## 3. Mínimos

| Elemento | Mínimo |
|---|---|
| Texto normal | 4,5:1 |
| Texto grande (24px ou mais, ou 18,66px em negrito) | 3:1 |
| Ícones, contorno de campos, indicador de foco e de seleção, linhas de gráfico, barras de progresso | 3:1 |

Elementos desabilitados e bordas meramente decorativas são isentos: informe o valor, sem reprovar.

## 4. Calcular

Não estime o contraste no olho: rode o script.

Um par:

```bash
node .claude/skills/verificar-contraste/scripts/contraste.mjs "#5b6673" "#f6f7f9" 4.5
```

Vários pares: grave um JSON no diretório temporário e passe o caminho.

```json
[
  { "nome": "claro: .suave sobre fundo", "frente": "#5b6673", "fundo": "#f6f7f9", "min": 4.5 },
  { "nome": "claro: botão desabilitado", "frente": "#17202a", "fundo": "#fff", "opacidade": 0.5, "isento": true },
  { "nome": "claro: rótulo na faixa do gráfico", "frente": "#0b5d3b", "fundo": ["rgba(34,160,107,0.1)", "#fff"] }
]
```

```bash
node .claude/skills/verificar-contraste/scripts/contraste.mjs <caminho>/pares.json
```

`fundo` em lista são camadas, da mais próxima para a mais distante (a última deve ser opaca). `min` padrão é 4.5.

## 5. Conferir na tela, se houver navegador

O cálculo por pares depende de você ter acertado a cascata. Se houver uma ferramenta de navegador, abra o app (`npm run dev`), execute o conteúdo de `scripts/auditoria.js` na página e repita em cada tela alterada, em largura de celular e de desktop (o layout muda em 820px), e em cada tema. Ele cobre textos e contornos de campos; estados como hover e foco, e as linhas do gráfico, continuam no passo 4.

Sem navegador, diga no relatório que a conferência foi só por cálculo.

## 6. Corrigir e relatar

Se algo que você alterou ou afetou reprovar, ajuste a cor (de preferência na variável, mantendo o tom) e rode de novo até passar. Se a correção mudar uma cor que a pessoa escolheu explicitamente, mostre o valor e a alternativa e deixe que ela decida.

Falhas que já existiam em partes não afetadas: apenas informe, sem corrigir.

No final da resposta, inclua um resumo curto:

```
Contraste: 12 pares verificados (tema claro), 0 reprovados. Conferência na tela: feita / não feita.
```

Liste par a par somente as reprovações, com o valor medido e o mínimo.
