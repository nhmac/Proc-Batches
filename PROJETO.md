# Proc-Batches

Agrupa os PDFs de etiquetas em batches até ao limite de quantidade.

- **App:** https://nhmac.github.io/Proc-Batches/ (Chrome, Edge ou Brave; pode ser instalada como app)
- **Repositório:** https://github.com/nhmac/Proc-Batches (código-fonte no `main`; o site é gerado e publicado pelo GitHub Actions)
- **Versão atual:** web 1.5.4 (o Procurar mostra as linhas da encomenda no XML; no Duplicados, "Lustre" sozinho na etiqueta = DPII Lustre e, se estiver na pasta CA Lustre, passa para a DPII Lustre; modo Procurar; modo Duplicados; opção "Apagar" desligada; sem o popup das fotos 10x10; encomendas 24 horas num batch à parte)

Os PDFs são lidos no browser e não são enviados para lado nenhum.

O **Agrupar** tem dois modos, escolhidos à mão antes de cada processo (abre sempre no primeiro):

- **Fotoprix + Dreambooks** (limite 4500): uma pasta com um PDF por etiqueta, cujo nome começa pelo
  número da encomenda. A quantidade é o número na `AREA_NUMERO` da 1.ª página.
- **Express** (limite 2300): um ou mais PDFs com várias folhas Express Profissional (botão
  "Escolher PDF…"). A quantidade de cada folha é a soma da coluna Qtd.

**Encomendas 24 horas** (desde a 1.4.4, nos dois modos): vão num batch à parte (indicação do utilizador,
2026-11-30). Uma encomenda com alguma folha / etiqueta 24 horas sai inteira dos batches normais e vai para
o "BATCH 24 HORAS" (o mesmo limite; vem primeiro). Os batches normais numeram-se a partir de 1 sem elas e,
quando uma encomenda 24 horas fica no meio do intervalo de um batch normal, o cartão avisa. Sinais
(`e24Horas`, testes em `testes/batches24.js`), vistos em etiquetas reais:
- Express: o produto da tabela diz "24 Horas" ("Impressão Fotográfica - Impressões 24 Horas - 10x15";
  ex. 6518707_1489629). A lista da direita ("Impressão 24 H - …") é da encomenda toda e não conta.
- Dreambooks: a categoria é "Fotos 24H" ("Ficheiros de Fotos 24H › 10 x 15 cm - Express"; ex. 3485545_2080082
  e 3486376_2082705).
Lê-se o texto das mesmas páginas que já eram lidas (página 1 das etiquetas; todas as folhas Express).

O limite está fixo no standard de cada modo (`LIMITE_BLOQUEADO`). Se os PDFs não forem do modo
escolhido, ou se misturarem Dreambooks e Fotoprix, o processo é bloqueado e a página mostra os
ficheiros em causa. Na 1.3.4 e na 1.3.6 o botão do modo Express esteve desligado (`data-desligado` no
`web/autobatch.html`); na 1.3.7 voltou a estar ligado.
Desde a 1.3.2 também é bloqueado, no modo Fotoprix + Dreambooks, quando algum
PDF não tem o número da quantidade na etiqueta (antes entrava no batch como 0, sem aviso). Desde
a 1.3.3 é bloqueado também quando algum PDF não começa pelo número da encomenda (antes ficava de
fora dos batches, sem aviso). O modo **Numeração** (próximo número de batch, a partir das pastas BATCHES)
já está no código mas desligado ("em desenvolvimento", `NUMERACAO_ATIVA`).

O modo **Duplicados** (desde a 1.4) encontra PDFs repetidos nas pastas de papel e tira as cópias a mais.
Ver "Modo Duplicados", abaixo.

O modo **Procurar** (desde a 1.5) diz em que batch está cada número de encomenda, a partir dos XML dos
batches. Ver "Modo Procurar", abaixo.

## Atualizar a app

O GitHub é a única fonte: funciona igual em qualquer PC ou no Claude Code na web.

1. `git pull` (sempre antes de começar).
2. Alterar `web/autobatch.html` e subir o "Versão web".
3. Testar: `py build_pages.py` gera o site em `_site/` (abrir o `_site/index.html`).
4. Publicar: commit e `git push`. O GitHub Actions ("Publicar site") gera e publica o site em
   1-2 minutos; os PCs recebem a versão nova ao abrir a app com internet.

Só usa a biblioteca padrão do Python e o git.

## Pastas

| | |
|---|---|
| `web/` | Fonte do site: `autobatch.html`, ícones PNG e pdf.js (`vendor/pdfjs`, Apache 2.0) |
| `.github/workflows/pages.yml` | Gera e publica o site a cada push ao `main` |
| `Inter/`, `icone.ico` | Fonte Inter (SIL OFL) e ícone, usados pelo site e pela versão Python |
| `PDFs/` | PDFs de exemplo para testes |
| `main.py`, `processamento_ui.py` | Versão Python (referência da lógica): tem os dois modos do Agrupar e as mesmas regras desde a 1.3.1; não tem a Numeração |
| `debug/` | Scripts para descobrir as coordenadas do número na etiqueta |
| `testes/` | `node testes/duplicados.js`, `node testes/batches24.js` e `node testes/procurar.js`: testes da lógica (sem ficheiros reais) |

## Versão Python e scripts de debug

Precisam do `customtkinter` e do `pdfplumber`, num ambiente virtual:

```
py -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe main.py
```

A zona onde se lê o número está em `AREA_NUMERO`, tanto no `main.py` como no `web/autobatch.html`.
Se o layout das etiquetas mudar, altera-se nos dois sítios.

## Tipo de encomenda pelo número

O Agrupar tem dois modos (Fotoprix + Dreambooks e Express) que nunca se misturam. O tipo de cada
encomenda tira-se do número, pela tabela `TIPOS` (no `main.py` e no `web/autobatch.html`, iguais):

| Tipo | Faixa | Em 2026-10 | Sobe por ano |
|---|---|---|---|
| Dreambooks | 1 000 000 a 4 999 999 | 3 477 048 | ~74 000 |
| Express | 5 000 000 a 9 999 999 | 6 533 615 | ~72 000 |
| Fotoprix | 10 000 000 a 99 999 999 | 10 246 495 | ~160 000 |

Até à 1.3 a regra era o 1.º algarismo (3, 6 e 1), e partia quando a numeração passasse de
3 999 999 para 4 000 000. Com as faixas há folga para décadas. Quando um número passa do `aviso` da
tabela (4 900 000 / 9 900 000), a página mostra "Atenção: numeração perto do limite", sem bloquear.

Casos reais de teste em `PDFs/novos testes/` (só nos PCs: os PDFs não vão para o git) (um PDF com várias encomendas de cada tipo, 2026-10-28).
Para o modo Fotoprix + Dreambooks dividem-se por página em `<id da folha>_label.pdf` (como na pasta das
etiquetas). O modo Express lê o PDF inteiro.

## Modo Duplicados

Encontra PDFs repetidos numa pasta com pastas de papel (ex.: a "00", com `CA Lustre`, `DPII Lustre`,
`DPII Glossy`, `DPII_Seda`, `Crystal_Brilho`) e tira as cópias a mais. Lógica no
`<script id="logica-duplicados">` (objeto `Duplicados`, sem DOM), interface no `<script id="duplicados">`.
A versão Python não tem este modo.

- **Repetido** = conteúdo igual byte a byte, com qualquer nome. Só se leem por inteiro os PDFs com
  tamanho repetido (SHA-256). PDFs com o mesmo nome e conteúdo diferente aparecem à parte e não se mexe neles.
- **Que cópias ficam:** só conta a tabela do item (Item | Produtos | Acabamentos | Qtd): o valor de
  cada "Tipo de Papel:" (`lerEtiqueta`). A lista do fundo da etiqueta ("Impressão 10x15 CA Lustre", …) e a
  Plastificação não contam (indicação do utilizador, 2026-11-18). O texto lê-se em linhas visuais (pdf.js,
  pedaços à mesma altura), para o valor sair na mesma linha que o rótulo. Fica uma cópia na pasta de cada
  papel da tabela: uma tabela com vários itens de papéis diferentes tem o PDF, de propósito, numa pasta de
  cada papel, e essas cópias ficam todas ("Ficam todas"). Saem as cópias em pastas de outros papéis.
  O papel da pasta tira-se do nome (`papelDaPasta`): família `CA`/`Crystal` ou `DPII` e acabamento Lustre,
  Brilho/Glossy, Seda/Silk ou Mate. "Lustre" sem família (Schools) serve para as duas famílias. Cópias na
  mesma pasta: fica a de nome original (`<encomenda>_<id>_label.pdf`).
- **Por decidir** (o operador clica nas cópias que ficam): sem Tipo de Papel na etiqueta, nenhuma pasta
  desses papéis, ou mais de uma pasta para o mesmo papel. Clicar numa cópia troca entre fica e sai (fica
  sempre pelo menos uma). Também se pode pôr qualquer PDF em "Não mexer neste".
- **Limpar:** "Mover para _Duplicados" (cria `_Duplicados` dentro da pasta escolhida, com as mesmas
  subpastas, e confirma a cópia antes de apagar o original). A opção "Apagar" (de vez) está no código mas
  desligada desde a 1.4.1, a pedido do utilizador (`data-desligado` no botão, como o Express na 1.3.4). Antes de cada
  ficheiro confirma que é igual, byte a byte, à cópia que fica. No fim lê a pasta de novo.
- **Fotos 10x10:** a 1.4.2 tinha um popup só de informação ("Fotos 10x10 encontradas" › Frontier ›
  Encomenda …). Foi retirado na 1.4.3, a pedido do utilizador: o código voltou ao da 1.4.1 (a análise
  volta a ler só uma etiqueta por grupo de repetidos, e cada etiqueta inteira).
- A pasta escolhe-se só para leitura; a autorização para alterar pede-se ao carregar em Limpar. Só funciona
  no Chrome/Edge com "Escolher pasta…" (ou ao arrastar a pasta). Sem isso, a análise faz-se mas o Limpar
  fica desligado. A pasta `_Duplicados` é ignorada nas análises seguintes.

Testado (2026-11-18) com uma pasta "00" real de 232 PDFs: o Tipo de Papel lê-se nas 232 etiquetas (um
papel em cada); 25 repetidos, 27 cópias a mais (21 em `CA Lustre`, 6 em `Crystal_Brilho`). O resultado foi
igual à limpeza feita à mão. Com vários papéis na tabela, testado com três etiquetas reais (6487018_1429109,
6487814_1430613 e 6488698_1432278: itens CA Lustre e DPII Lustre, de 2 e 3 páginas): ficam as cópias em
CA Lustre e DPII Lustre, saem as de outras pastas. O valor do "Tipo de Papel" acaba no " - " seguinte, porque
as linhas "Ficheiros de: … - Tipo de Papel: … - Plastificação: …" das páginas seguintes o repetem.

## Modo Procurar

Veio do artefacto "Procurar em Batches" do claude.ai (pedido do utilizador, 2026-12-01), com a mesma
lógica. Lógica no `<script id="logica-procurar">` (objeto `Procurar`, sem DOM; testes em
`testes/procurar.js`), interface no `<script id="procurar">`. A versão Python não tem este modo.

- Escrevem-se os números (um por linha, ou separados por espaço, vírgula ou ponto e vírgula) e
  carregam-se os ficheiros dos batches: "Escolher pasta…" (lê as subpastas), "Escolher ficheiros…" ou
  arrastar para a janela. Imagens, PDFs e outros binários são ignorados. Os ficheiros só se leem.
- Cada ficheiro: o número do batch é o `<batch-id>` (sem ele, o último número do nome do ficheiro); cada
  `<order>` é uma encomenda, com o `<order-id>`, as imagens e as cópias (`copies="…"`). O intervalo do
  batch é o menor e o maior número de encomenda (antes do "_").
- A pesquisa corre em todo o texto e só conta o número completo (3480140 não apanha 34801401). Mostra o
  batch e a encomenda onde aparece (ou a linha, se estiver fora de uma encomenda). Desde a 1.5.4 mostra
  também as linhas do XML que são dessa encomenda, do `<order>` ao `</order>` ("Linhas 11 a 709 de
  dreambooks-batch-3974.xml"), para a encontrar no ficheiro. Um número que não
  aparece diz se está dentro do intervalo de algum batch ou entre que batches ficaria.
- "Copiar resultados" copia uma linha por número (número, tabulação, batches ou "NÃO EXISTE").
- Os números escritos ficam guardados no browser (`procbatches.procurar.nums`); os ficheiros não.
