# Plano de Implementação — Expansão dos Oráculos (`CWN`, `AWN` & `WWN`)

Plano incremental para extrair e integrar as tabelas faltantes dos PDFs em [00.livros](file:///home/caio/Documentos/github/starforged/00.livros) para o [Oráculo Solo](file:///home/caio/Documentos/github/pages/oraculo.html).

As entregas estão organizadas em **6 lotes por ordem decremental de valor** — ou seja, os primeiros lotes entregam o maior ganho prático de jogo solo por esforço, e os últimos cobrem refinamentos e conteúdo opcional/nicho.

> **Estado atual (`pages/`):** SF (`250` tabelas / `11` geradores), SWN (`196` tabelas / `10` geradores), CWN (`110` tabelas / `6` geradores), WWN (`185` tabelas / `5` geradores) e AWN (`12` tabelas / `2` geradores).

---

## Lote 1 — Core Pós-Apocalíptico do AWN: Enclaves & Sítios de Encontro *(Valor Máximo)*

**Por que primeiro:** Hoje [awn.js](file:///home/caio/Documentos/github/pages/js/packs/awn.js) possui apenas `12` tabelas (Estigmas e Espólio High-Tech). Sem assentamentos e locais de exploração, o AWN ainda não sustenta uma sessão completa sozinho.

* **Fonte:** `AshesWithoutNumber_FreeVersion_071025.pdf` *(Free Edition — seguro para repo público)*
* **Escopo a extrair:**
  * **Enclaves (`pp. 110–134` do livro):** criação de Enclaves + **Enclave Tags** completas (*Enemies, Friends, Complications, Things, Places*).
  * **Sítios de Encontro / Ruínas (`pp. 152–189`):** **Encounter Site Tags** completas + *One-Roll Encounter Site Past*, *Features*, *Occupants*, *One-Roll Occupant Details*, *Leadership*, *Hazards* e *Encounter Site Loot Tables*.
* **Novos Geradores Compostos em [oraculo-generators.js](file:///home/caio/Documentos/github/pages/js/oraculo-generators.js):**
  1. **Enclave / Assentamento Sobrevivente (AWN)** *(estatísticas narrativas + 2 Enclave Tags completas)*.
  2. **Sítio de Encontro / Ruína (AWN)** *(passado + característica + ocupantes + liderança + perigo + loot + Site Tag)*.
* **Critério de pronto:** AWN passa de `12` para `~35+` tabelas/tags e ganha `2` novos geradores completos salváveis no Diário.

---

## Lote 2 — Descritores Completos das 50 *Mission Tags* do CWN *(Valor Muito Alto)*

**Por que em segundo:** Em [cwn.js](file:///home/caio/Documentos/github/pages/js/packs/cwn.js), a tabela `Mission Tags` (`1d50`) hoje exibe apenas o título da tag (ex.: *Abandoned Town*), sem os 5 blocos de ideias que tornam o sistema de Kevin Crawford tão poderoso na mesa.

* **Fonte:** `CitiesWithoutNumber_Deluxe_083023.pdf` *(pp. 144–157 do livro — o mesmo conteúdo consta na Free Edition)*
* **Escopo a extrair:**
  * Todas as **50 Mission Tags** com parágrafo descritivo + 3 exemplos cada para **Enemies**, **Friends**, **Complications**, **Things** e **Places**.
* **Melhorias de UI & Gerador:**
  * Aba/seção **50 Mission Tags** no painel CWN (no mesmo padrão visual rico das *100 World Tags* do SWN, com filtro e rolagem de 2 tags).
  * Atualizar o gerador **Missão Cyberpunk (CWN)** para rolar **2 Mission Tags completas** (com botões individuais de re-rolagem) em vez de apenas 1 título seco.
* **Critério de pronto:** Todas as 50 tags com descritor completo visíveis, pesquisáveis no `Ctrl+K` e integradas ao gerador de missões.

---

## Lote 3 — Metrópole, Distritos & Infiltração no CWN *(Valor Alto)*

**Por que em terceiro:** O módulo atual do CWN foca em missões, corporações, gangues e contatos, mas não gera a **cidade** nem os **distritos** onde esses grupos operam, nem o passo a passo de **invasão de instalações**.

* **Fonte:** `CitiesWithoutNumber_Deluxe_083023.pdf`
* **Escopo a extrair:**
  * **Creating The World / Creating The City (`pp. 110–120`):** tabelas de macrocenário, governo, infraestrutura e atmosfera da metrópole.
  * **Building Your Districts (`pp. 121–125`):** gerador de distritos (nível de segurança, demografia, controle corp/gangue, pontos marcantes).
  * **Creating an Intrusion Mission (`pp. 169–171`):** estrutura de segurança, sensores, alarmes e nós de infiltração.
  * **NPC Cyber Descriptions (`pp. 194–195`):** descrições visuais rápidas de ciberimplantes em PNJs.
* **Novos Geradores Compostos:**
  1. **Cidade & Distrito Cyberpunk (CWN)**.
  2. **Infiltração / Instalação Alvo (CWN)**.
* **Critério de pronto:** O usuário consegue gerar do zero um distrito urbano, uma instalação para invadir e os NPCs/contratos ligados a ela.

---

## Lote 4 — Campanhas, Crises e Ameaças Específicas do AWN *(Valor Médio-Alto)*

**Por que em quarto:** Depois de já possuir Enclaves e Sítios (Lote 1), este lote fecha o ciclo de campanha do *Ashes Without Number* para qualquer subgênero (*Fallout*, *The Walking Dead*, *Mad Max*).

* **Fonte:** `AshesWithoutNumber_FreeVersion_071025.pdf`
* **Escopo a extrair:**
  * **Creating Your Region & Building Crises (`pp. 144–151`):** geradores regionais e de crises pós-apocalípticas.
  * **Creating Adventures (`pp. 190–201`):** tabelas de aventuras (*Crisis*, *Exploration*, *Social*) e recompensas de patronos.
  * **Geradores Temáticos de Criaturas/Surtos:** *One-Roll Beastfolk Pack* (`p. 211`), *One-Roll Zombie Plague Generator* (`p. 226`) e *Nemesis Traits* (`p. 228`).
* **Novos Geradores Compostos:**
  1. **Região, Crise & Aventura (AWN)**.
  2. **Surtos & Ameaças dos Ermos (Praga Zumbi / Bando Beastfolk / Nêmesis)**.
* **Critério de pronto:** Cobertura completa da camada de campanha e encontros do AWN sem depender de outros sistemas.

---

## Lote 5 — Tradução Progressiva (PT-BR) de `CWN`, `WWN` e `AWN` *(Valor Médio)*

**Por que em quinto:** Hoje Starforged e SWN estão 100% em português, enquanto CWN, WWN e AWN mantêm textos originais em inglês. Traduzir unifica a experiência visual e deixa o Diário de Sessão totalmente em PT-BR.

* **Estratégia recomendada (sub-lotes):**
  1. **Sub-lote 5A (Maior retorno):** Traduzir os rótulos de campos, títulos de todas as tabelas e os resultados de **AWN** (menor volume) + **Mission Tags e tabelas principais de CWN**.
  2. **Sub-lote 5B:** Traduzir as tabelas centrais do **WWN** usadas nos 5 geradores compostos (Nações, Cortes, Cidades/Vilas/Enclaves, Ruínas, Ermos).
  3. **Sub-lote 5C:** Traduzir as **200 Tags do WWN** e o restante do catálogo secundário.
* **Glossário base:** Seguir os termos já padronizados em `inumeras-estrelas` (*Perícias*, *Focos*, *NT*, *PNJ*, *Tag*).

---

## Lote 6 — Conteúdo Opcional, Deluxe e Nicho *(Valor Baixo / Sob Demanda)*

**Por que por último:** Trata-se de material específico de cenários alternativos, regras mecânicas ou conteúdo exclusivo de edição paga (*Deluxe*), que não bloqueia o jogo solo padrão e exige atenção de licenciamento em repositório público.

* **Itens possíveis:**
  * **CWN Deluxe (`pp. 223–229`):** *Variant Humanity*, *Cyber Alienation* e *Cheap Cyber* (para repo público, usar apenas resumos estruturais ou manter como pacote local importável via JSON).
  * **CWN / AWN Magia & Tecno-feitiçaria (`CWN pp. 230–247` / AWN Deluxe):** apenas se quiser habilitar modo *Shadowrun* ou *Ciência Sombria* no futuro (seguindo o mesmo padrão do toggle de magia do WWN).
  * **WWN Tabelas de Combate & Masmorras (`swnr/wwn-roll-tables`):** tabelas extras de complicações táticas de combate (*Combat-Urban*, *Combat-Wilderness*, *Combat-Twists*) para complementar o WWN.
  * **AWN Tabelas de Equipamento/Veículos (`pp. 75–94`):** listas de sucata armada e veículos improvisados para rolagem rápida de espólio.

---

## Resumo da Ordem de Execução

| Ordem | Lote | Foco | Impacto no Oráculo |
| :---: | :--- | :--- | :--- |
| **1º** | **Lote 1** | AWN: Enclaves & Sítios de Encontro | Tira o AWN de 12 tabelas e torna o sistema autossuficiente |
| **2º** | **Lote 2** | CWN: 50 *Mission Tags* completas | Desbloqueia o coração narrativo das missões Cyberpunk |
| **3º** | **Lote 3** | CWN: Cidade, Distritos & Infiltração | Completa a criação urbana e mapas de missão CWN |
| **4º** | **Lote 4** | AWN: Crises, Aventuras, Zumbis & Beastfolk | Fecha o ciclo de campanha e ameaças pós-apocalípticas |
| **5º** | **Lote 5** | Tradução PT-BR (`AWN` → `CWN` → `WWN`) | Unifica o idioma de todos os 5 sistemas e do Diário |
| **6º** | **Lote 6** | Extras Deluxe, Magia CWN & Tabelas de Combate | Expansões opcionais sob demanda |

