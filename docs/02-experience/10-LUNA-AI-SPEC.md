# 10-LUNA-AI-SPEC.md — Especificação Funcional: Luna AI + Owner Program Intelligence

> **Status:** ESPECIFICAÇÃO FUNCIONAL — aguardando validação do OWNER
> **Última atualização:** 2026-12-22
> **Fonte:** Especificação organizada pelo OWNER via ChatGPT
> **Módulo:** Luna AI + Owner Program Intelligence (separado do manifesto geral)

---

## 1. Visão geral

Transformar o TASUKETE num sistema capaz de compreender a relação entre:

| Entidade | Descrição |
|---|---|
| Robôs industriais FANUC | 3 robôs (MGM-1, MGM-2, MGM-3) |
| Programas de soldadura | .TP, versões, conteúdo |
| Instruções de arco | Arc Start, Arc End, movimentos, posições |
| Peças produzidas | Alsina, Contenedor, etc. |
| Localizações físicas | Pezinho esquerdo, orelha, junção lateral |
| Problemas de qualidade | Solda escorrendo, porosidade, etc. |
| Fotografias | Técnicas (OWNER) + ocorrências (operário) |
| Histórico de retrabalho | Todas as ocorrências |
| Parâmetros de soldadura | Schedules, feedback de fontes |
| Conhecimento técnico | Manuais, procedimentos, documentação |

**Princípio fundamental:**
> O operador informa o que aconteceu; o OWNER identifica tecnicamente o programa; a Luna relaciona as informações e ajuda a investigar o problema.

---

## 2. Luna AI — Industrial Welding Intelligence

A Luna não é um chatbot genérico. É uma **especialista digital em soldadura robotizada**, programação FANUC, ArcTool, fontes de soldadura e análise industrial.

### 2.1. Conhecimento técnico

| Fonte | Descrição |
|---|---|
| Manuais FANUC e ArcTool | Por equipamento e versão |
| Documentação Fronius | Fontes e interfaces |
| Outros fabricantes | Equipamentos diversos |
| Procedimentos internos | Soldadura da fábrica |
| Programas FANUC | Versões e histórico |
| Weld Schedules | Procedimentos de solda |
| Parâmetros de soldadura | Dados disponíveis |
| Fotografias | Referências técnicas e defeitos |
| Histórico de qualidade | Retrabalho e ocorrências |
| Dados de produção | Ciclos, tempos, paragens |

**Regra:** Documentação pesquisável por fabricante, modelo, controlador, versão de software e equipamento. Luna não mistura documentação de controladores/versões diferentes sem verificar aplicabilidade.

### 2.2. Capacidades pretendidas

| # | Capacidade |
|---|---|
| 1 | Interpretar estrutura de programas FANUC |
| 2 | Identificar Arc Start, Arc End, movimentos, posições, schedules |
| 3 | Consultar identificações técnicas do OWNER |
| 4 | Relacionar defeitos com localizações físicas e instruções |
| 5 | Analisar fotos de ocorrências (quando validado) |
| 6 | Consultar parâmetros e feedback de fontes |
| 7 | Comparar programas e versões |
| 8 | Identificar problemas recorrentes |
| 9 | Analisar retrabalho por peça, robô, mesa, programa, localização, período |
| 10 | Investigar possíveis causas de defeitos |
| 11 | Apresentar recomendações técnicas com evidências |
| 12 | Produzir relatórios de produção, qualidade, eficiência e retrabalho |

**Regra crítica:** Luna distingue sempre **factos**, **hipóteses** e **correlações**. Não apresenta associação estatística como causa comprovada.

### 2.3. Recomendações técnicas

Quando identificar problema, Luna apresenta:

| Campo | Descrição |
|---|---|
| Problema observado | O que aconteceu |
| Peça e localização | Onde aconteceu |
| Robô e programa | Contexto físico |
| Instrução FANUC relacionada | Arc Start específico |
| Linha atual | Na versão correspondente |
| Schedule/procedimento associado | Quando aplicável |
| Histórico de ocorrências semelhantes | Recorrência |
| Dados da fonte de soldadura | Feedback disponível |
| Documentação técnica consultada | Base de conhecimento |
| Possíveis causas | Hipóteses fundamentadas |
| Grau de confiança | Nível de evidência |
| Testes recomendados | Ações pra validar |

**Regra de segurança:** Luna NÃO altera automaticamente programas, schedules ou parâmetros. Recomendações são avaliadas e aprovadas por pessoas autorizadas.

---

## 3. Owner Program Intelligence

**FANUC Virtual Teach Pendant & Annotation Editor** — módulo exclusivo do perfil OWNER.

Interface de programação e interpretação visual, semelhante a VS Code combinado com Teach Pendant virtual. **NÃO é Teach Pendant de comando do robô** — é ferramenta de consulta, identificação e contexto técnico.

### 3.1. Importação dos programas

| Campo | Descrição |
|---|---|
| Robô associado | MGM-1, MGM-2, MGM-3 |
| Nome do programa | PECA_A, etc. |
| Peça/família associada | Vínculo ao produto |
| Versão | Controle de versão |
| Data da última sincronização | Quando foi importado |
| Conteúdo original importado | Código FANUC completo |
| Histórico de versões | Todas as versões |
| Estado de sincronização | Sincronizado / desatualizado |

### 3.2. Interface do editor

| Elemento | Descrição |
|---|---|
| Programa completo | Visualização total |
| Linhas numeradas | Numeração clara |
| Instruções FANUC | Sintaxe real |
| Destaque de sintaxe | Colorização |
| Pesquisa de instruções | Busca rápida |
| Navegação por linha | Ir para linha |
| Navegação por Arc Start/End | Jump entre arcos |
| Consulta de movimentos/posições/schedules | Detalhes técnicos |
| Identificação visual de instruções anotadas | Badge/marcador |
| Painel lateral de informações técnicas | Contexto |

### 3.3. Ações estruturadas do OWNER

| Ação | Descrição |
|---|---|
| Identificar início de soldadura | Marcar Arc Start |
| Identificar fim de soldadura | Marcar Arc End |
| Associar localização física | Vincular à peça |
| Identificar movimento/posição | J, L, C, etc. |
| Associar Weld Schedule | Parâmetros de solda |
| Identificar procedimento de soldadura | WPS/PQR |
| Adicionar comentário técnico | Nota estruturada |
| Criar observação para a Luna | Contexto pra IA |
| Acrescentar fotografia de referência | Imagem técnica |

**Plus:** Campo de texto livre estilo VS Code para comentários gerais.

### 3.4. Identificação dos pontos de soldadura

Cada ponto recebe **identificador técnico próprio e persistente**:

```
ARC_START_001
├── Programa: PECA_A
├── Robô: 01
├── Instrução: Arc Start [3]
├── Linha atual: 52
├── Localização: Pezinho esquerdo
├── Descrição: início da soldadura na união do apoio inferior esquerdo com a estrutura
└── Fotografia técnica: [referência do OWNER]

ARC_START_002
├── Programa: PECA_A
├── Robô: 01
├── Instrução: Arc Start [4]
├── Linha atual: 68
├── Localização: Pezinho direito
└── Fotografia técnica: [referência do OWNER]
```

**Regra:** Uma peça pode ter 8, 10, 15 ou mais pontos. Sistema não impõe quantidade fixa.

### 3.5. Identidade das instruções

| Aspecto | Decisão |
|---|---|
| Número da linha | NÃO é identidade permanente |
| Identidade estável | Baseada em estrutura + características + contexto |
| Linha guardada como | Localização atual naquela versão |
| Preservação | Quando correspondência for inequívoca |
| Revisão | Quando instrução removida/substituída/alterada de forma duvidosa |

**Exemplo:** Arc Start na linha 52 → adicionam 3 linhas → vai pra linha 55 → continua sendo o mesmo ponto.

### 3.6. Anotações estruturadas vs comentários livres

**Nível A — Informação estruturada:**
- Identificador técnico
- Tipo de instrução
- Programa e versão
- Robô
- Localização física
- Linha atual
- Schedule associado
- Estado da identificação

**Nível B — Informação descritiva:**
- Comentário técnico do OWNER
- Explicação do ponto
- Observações de programação
- Recomendações internas
- Fotografias de referência

**Regra:** Luna reconhece identificação estruturada como referência técnica explícita; comentário livre é informação complementar.

---

## 4. Fotografias técnicas do OWNER

| Aspecto | Decisão |
|---|---|
| Finalidade | Documentar região física identificada |
| Exemplos | Pezinho esquerdo, junção lateral, orelha superior |
| Armazenamento | Documentação técnica da peça e programa |
| Visibilidade | NÃO aparece no fluxo do operário |
| Uso futuro | Referência pra análise visual da Luna |

**Regra:** Operador não precisa abrir, analisar ou comparar fotos técnicas pra registrar defeito.

---

## 5. Biblioteca global de problemas + localizações individuais

### 5.1. Problemas (biblioteca global)

| Problema | Descrição |
|---|---|
| Solda escorrendo | Excesso de material fluido |
| Solda excessiva | Acúmulo acima do especificado |
| Porosidade | Vazios no cordão |
| Falta de material | Deposição insuficiente |
| Falta de soldadura | Cordão incompleto |
| Escória | Inclusões não metálicas |
| Soldadura irregular | Cordão desuniforme |
| Defeito de acabamento | Problema superficial |
| Outros | Configuráveis |

**Regra:** Biblioteca global, compartilhada por todas as peças, gestão centralizada.

### 5.2. Localizações (biblioteca individual por peça)

| Peça | Localizações |
|---|---|
| PECA_A | Pezinho esquerdo, pezinho direito, orelha superior, junção lateral esquerda, junção lateral direita, barra central |
| PECA_B | Suporte frontal, suporte traseiro, união superior, junção lateral |
| PECA_C | [Definido pelo OWNER] |

**Regra:** PECA_B não tem "pezinho esquerdo" se não tiver essa região.

### 5.3. Relação problema + localização

```
Problema global: Solda escorrendo
+ Peça: PECA_A
+ Localização: Pezinho esquerdo
+ Identificação técnica: ARC_START_001
= Ocorrência vinculada ao ponto de soldadura
```

---

## 6. Aplicação do operador — registro rápido

### 6.1. Fluxo

```
1. Seleciona o problema
   [Solda escorrendo ▼]

2. Seleciona a localização
   (•) Pezinho esquerdo
   ( ) Pezinho direito
   ( ) Orelha superior
   ( ) Não sei identificar

3. [Opcional] Fotografia da ocorrência

4. Confirma o registro
   [REGISTRAR]
```

**Regras:**
- Não consulta fotos técnicas
- Não interpreta imagens
- Não procura linhas de programa
- Não realiza diagnósticos

### 6.2. Fotografia da ocorrência

| Aspecto | Decisão |
|---|---|
| Finalidade | Evidência real do problema |
| Associação | Ocorrência, peça, localização, problema, operador, data/hora, robô, mesa, sessão, programa/versão |
| Obrigatoriedade | Configurável por tipo de problema |
| Regra | Não obrigar fotografia indiscriminada |

---

## 7. Encaminhamento e visibilidade do retrabalho

| Perfil | Visibilidade |
|---|---|
| Soldador | ✅ Obrigatória |
| Chefe de Soldadura | ✅ Obrigatória |
| Supervisor | ✅ Conforme regras de notificação |
| OWNER | ✅ Acesso global |

**Regras:**
- Classificação do operário NÃO depende de aprovação prévia
- Operário identifica imediatamente; equipe técnica acompanha
- Ocorrência apresenta: problema, localização, foto, peça, robô/mesa, programa/versão, identificação técnica, operador, data/hora

---

## 8. Ligação automática ocorrência ↔ programa FANUC

```
OPERADOR REGISTRA:
├─ Problema: Solda escorrendo
├─ Peça: PECA_A
└─ Localização: Pezinho esquerdo

    ↓ TASUKETE consulta identificação do OWNER

CORRESPONDÊNCIA TÉCNICA:
├─ Robô: 01
├─ Programa: PECA_A
├─ Identificação: ARC_START_001
├─ Instrução: Arc Start [3]
├─ Linha atual: 55
├─ Schedule: [quando aplicável]
└─ Foto técnica: [referência OWNER]

    ↓ Luna recebe ocorrência já relacionada

LUNA ANALISA:
├─ Não precisa adivinhar qual instrução é o pezinho
└─ Recebe contexto técnico completo
```

**Nota:** Linha 55 é apenas localização atual na versão sincronizada.

---

## 9. Sincronização dos programas FANUC

### 9.1. Detecção de alterações

| Tipo de alteração | Efeito nas identificações |
|---|---|
| LOOP, PAUSE, limpeza, CALL PROGRAM | ✅ Continuam válidas |
| Deslocamento de linha | ✅ Não invalida |
| Remoção/substituição de Arc Start | 🔴 Revisão do OWNER |
| Alteração de contexto de solda | 🔴 Revisão do OWNER |

### 9.2. Programa desatualizado

```
┌─────────────────────────────────────────┐
│  ⚠️ PROGRAMA DO ROBÔ DESATUALIZADO      │
├─────────────────────────────────────────┤
│  Robô: 01                               │
│  Programa: PECA_A                       │
│  Versão guardada: 1.0                   │
│  Alteração detectada no controlador     │
│                                         │
│  [Iniciar sincronização]                │
│  [Ver diferenças]                       │
└─────────────────────────────────────────┘
```

### 9.3. Validação pós-atualização

| Situação | Ação |
|---|---|
| Identificações ainda válidas | ✅ Preservadas |
| Linhas atuais | 🔄 Atualizadas |
| Alterações estruturais relevantes | 📋 Apresentadas |
| Identificações duvidosas | ⏳ Pendentes de validação |
| Pontos removidos/modificados | 🔴 Não apresentados como válidos sem confirmação |

**Regra:** Histórico de versões e anotações preservado.

---

## 10. Luna Program Intelligence — análise de retrabalho

### Exemplo de investigação

**Problema:** Solda escorrendo recorrente no pezinho esquerdo da PECA_A.

**Luna investiga:**

| # | Pergunta |
|---|---|
| 1 | Quantas ocorrências nessa localização? |
| 2 | Em quais robôs acontece? |
| 3 | Quais programas e versões envolvidos? |
| 4 | Qual Arc Start associado à região? |
| 5 | Qual Arc End e schedule relacionados? |
| 6 | Quais parâmetros disponíveis? |
| 7 | Há alterações recentes no programa? |
| 8 | Há eventos de falha ou perda de arco? |
| 9 | Há diferenças de comportamento entre robôs? |
| 10 | O mesmo problema aparece em outras peças/localizações? |

### Exemplo de análise da Luna

> Foram identificadas ocorrências recorrentes de solda escorrendo no pezinho esquerdo da PECA_A. A região está associada ao ARC_START_001 do programa PECA_A. A recorrência aparece sobretudo na versão analisada e em determinados ciclos. Recomenda-se comparar os parâmetros e o feedback da fonte de soldadura, verificar o schedule associado e realizar um teste controlado.

**Regra:** Luna apresenta dados que sustentam a recomendação e indica quando não existe evidência suficiente.

---

## 11. Métricas e inteligência industrial

| Métrica | Descrição |
|---|---|
| Defeitos mais frequentes | Ranking por tipo |
| Localizações com maior incidência | Ranking por região |
| Problemas por peça | Análise por produto |
| Problemas por robô | Análise por equipamento |
| Problemas por programa | Análise por código |
| Problemas por instrução | Análise por Arc Start/End |
| Problemas por schedule | Análise por parâmetros |
| Evolução por versão | Antes/depois de alterações |
| Tempo em retrabalho | Custo operacional |
| Recorrência de problemas | Padrões temporais |
| Taxa de retrabalho | % sobre produção total |
| First Pass Yield | % aprovadas na primeira |
| Comparação robôs/turnos | Benchmarking |

**Regra:** Retrabalho continua associado à peça original. Não gera nova unidade produzida. Produção e qualidade contabilizadas separadamente.

---

## 12. Auditoria e segurança

### Editor do OWNER

| Evento | Registrado |
|---|---|
| Quem criou anotação | ✅ |
| Quem alterou identificação | ✅ |
| Quem substituiu fotografia | ✅ |
| Programa e versão utilizados | ✅ |
| Data e hora da alteração | ✅ |
| Histórico anterior e posterior | ✅ |

### Ocorrências de qualidade

| Evento | Registrado |
|---|---|
| Quem identificou o problema | ✅ |
| Quem anexou a fotografia | ✅ |
| Quem acompanhou o retrabalho | ✅ |
| Quem realizou a intervenção | ✅ |
| Resultado final | ✅ |
| Data e hora de cada ação | ✅ |

### Segurança industrial

| Aspecto | Decisão |
|---|---|
| Integração industrial | Começa em modo leitura/monitorização |
| Editor virtual | NÃO envia comandos de movimento |
| Não inicia ciclos | ✅ |
| Não altera programas no controlador | ✅ |
| Não modifica parâmetros automaticamente | ✅ |
| Alterações técnicas | Sob controle humano e procedimentos de segurança |

---

## 13. Estrutura final dos módulos

### Owner Program Intelligence

| # | Módulo |
|---|---|
| 1 | FANUC Program Repository |
| 2 | Virtual Teach Pendant |
| 3 | Program Viewer & Code Editor |
| 4 | Arc Start / Arc End Mapping |
| 5 | Welding Point Identification |
| 6 | Technical Annotation Studio |
| 7 | Reference Photo Management |
| 8 | Program Version Control |
| 9 | FANUC Synchronization |
| 10 | Annotation Validation |

### Luna AI

| # | Módulo |
|---|---|
| 1 | Technical Knowledge Base |
| 2 | FANUC Program Intelligence |
| 3 | Robot–Table–Piece Context Engine |
| 4 | Welding Diagnosis Engine |
| 5 | Visual Quality Intelligence |
| 6 | Rework Pattern Analysis |
| 7 | Process Optimization |
| 8 | Continuous Learning |
| 9 | Automated Industrial Reports |

### Operator Quality

| # | Módulo |
|---|---|
| 1 | Global Defect Library |
| 2 | Piece-Specific Location Catalog |
| 3 | Quick Defect Registration |
| 4 | Occurrence Photography |
| 5 | Automatic Technical Mapping |
| 6 | Rework Notification and Tracking |

---

## 14. Princípios inegociáveis

| # | Princípio |
|---|---|
| 1 | Operador registra problema em poucos cliques |
| 2 | Problemas = biblioteca global compartilhada |
| 3 | Localizações = biblioteca individual por peça |
| 4 | Operador não consulta fotos técnicas |
| 5 | Fotos do OWNER = referências internas |
| 6 | Fotos do operário = documentam ocorrências reais |
| 7 | OWNER pode identificar e comentar livremente |
| 8 | Anotações técnicas têm estrutura própria + texto livre |
| 9 | Identidade de ponto não depende só de nº de linha |
| 10 | Alterações de programas são detectadas e sincronizadas |
| 11 | Luna consulta identificações técnicas do OWNER |
| 12 | Luna recomenda com evidências, sem inventar causas |
| 13 | Histórico e versões nunca são apagados por atualização |
| 14 | Nenhuma recomendação da Luna modifica automaticamente programação ou parâmetros |

---

## 15. Objetivo final

O TASUKETE não se limita a registrar que uma peça teve retrabalho. Ele compreende:

| Pergunta | Resposta |
|---|---|
| Qual foi o problema? | Tipo de defeito |
| Em que peça aconteceu? | Produto específico |
| Em que região física? | Localização identificada |
| Qual instrução de soldadura está associada? | Arc Start/End mapeado |
| Qual programa estava instalado? | Versão específica |
| Qual schedule estava relacionado? | Parâmetros de solda |
| Que condições foram registradas? | Dados do processo |
| O mesmo problema já aconteceu? | Histórico de recorrência |
| Que investigação técnica ajuda? | Recomendação da Luna |

**Papéis:**
- OWNER constrói a inteligência técnica dos programas
- Operador fornece registros rápidos e objetivos
- Soldador e Chefe de Soldadura acompanham ocorrências e intervenções
- Supervisor acompanha produção e qualidade
- Luna transforma informação em conhecimento técnico, diagnóstico e oportunidades de melhoria

**Visão:** O TASUKETE compreende não apenas quantas peças foram produzidas, mas **onde, como e por que** os problemas de soldadura estão acontecendo.

---

## 16. Status de validação

| Área | Status |
|---|---|
| Especificação funcional | ✅ Completa |
| Integração FANUC (leitura) | ⏳ Precisa validação no equipamento real |
| Integração Fronius | ⏳ Precisa validação no equipamento real |
| Análise visual da Luna | ⏳ Funcionalidade futura, requer validação |
| Comando do robô via editor | ❌ Não será implementado (segurança) |
| Alteração automática de parâmetros | ❌ Não será implementado (segurança) |

---

## 17. Próximo passo

Transformar esta especificação em documentos técnicos implementáveis:

1. **Schema SQL completo** (tabelas, índices, RLS)
2. **API contracts** (endpoints REST)
3. **Componentes Vue** (estrutura de telas)
4. **Integração FANUC** (protocolo de leitura)
5. **Testes de aceitação** (critérios E2E)
