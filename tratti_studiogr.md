# Sistema di Analisi e Comunicazione — Studio GR
## Guida Integrata alla Lettura dei 10 Tratti Psicometrici

> **Nota metodologica.** Il punteggio di ogni tratto è normalizzato su scala **0–200**. Il modello implementato è identificato come `reverse_engineered_v1`: è una ricostruzione ragionata basata su `question_mapping.json`, una coppia completa risposte/risultato e i report di esempio, non il manuale proprietario ufficiale.
>
> I colori sono determinati da **soglie normative specifiche per gruppo**, non dal confronto diretto con SCH:
> - 🔴 **Out Point**: punteggio < 80 per tutti i tratti
> - 🔵 **Zona Stress**: da 80 fino alla soglia Strength del tratto
> - 🟢 **Punto di Forza**: da 120 per `SCH/STI/MOT/CDF`, da 170 per `EFF/EFX`, da 100 per `QNR/QLR/SVI/PAR`
>
> **SCH resta dinamica**: il suo punteggio posiziona il cerchio personale di Schematicità e permette il confronto relativo con gli altri tratti, ma non sostituisce le soglie normative usate per colorare i nove spicchi.
>
> **Leadership**, **Maturità** e **Potenziale di crescita** non fanno parte dei 10 tratti: sono valutazioni separate derivanti da assessment clinico indipendente.

---

## Indice

1. [Idea di fondo del modello](#1-idea-di-fondo-del-modello)
2. [Tre cluster di lettura](#2-tre-cluster-di-lettura)
3. [Come leggere i punteggi](#3-come-leggere-i-punteggi)
4. [Come leggere un profilo in 5 passaggi](#4-come-leggere-un-profilo-in-5-passaggi)
5. [Mappa rapida dei 10 tratti](#5-mappa-rapida-dei-10-tratti)
6. [SCH — Schematicità](#6-sch--schematicità)
7. [STI — Stile di Vita](#7-sti--stile-di-vita)
8. [MOT — Motivazione](#8-mot--motivazione)
9. [CDF — Capacità di Fronteggiare](#9-cdf--capacità-di-fronteggiare)
10. [EFF — Efficienza](#10-eff--efficienza)
11. [EFX — Efficacia](#11-efx--efficacia)
12. [QNR — Quantità di Responsabilità](#12-qnr--quantità-di-responsabilità)
13. [QLR — Qualità di Responsabilità](#13-qlr--qualità-di-responsabilità)
14. [SVI — Spazio Vitale](#14-svi--spazio-vitale)
15. [PAR — Partecipazione](#15-par--partecipazione)
16. [Interazioni trasversali principali](#16-interazioni-trasversali-principali)
17. [Tensioni strutturali da monitorare](#17-tensioni-strutturali-da-monitorare)
18. [Euristiche interpretative](#18-euristiche-interpretative)
19. [Corrispondenze con i Big Five](#19-corrispondenze-con-i-big-five)
20. [Profili esemplificativi](#20-profili-esemplificativi)

---

## 1. Idea di fondo del modello

Letto in modo sintetico, il modello StudioGR si organizza attorno a quattro domande implicite:

| Area implicita | Tratti principali | Domanda di fondo |
|----------------|-------------------|------------------|
| **Struttura** | `SCH`, `STI` | "La persona ha ordine interno e una direzione?" |
| **Energia e spinta** | `MOT`, `EFF`, `EFX` | "Ha voglia, ritmo e capacità di chiudere?" |
| **Tenuta** | `CDF` | "Regge pressione, giudizio e imprevisto?" |
| **Responsabilità e relazione** | `QNR`, `QLR`, `SVI`, `PAR` | "Come guida, corregge e si mette in contatto con gli altri?" |

Questo rende il modello meno simile a una semplice lista di tratti e più simile a una **grammatica del comportamento lavorativo e relazionale**. L'obiettivo non è tradurre i Big Five, ma costruire una guida di lettura specifica per la realtà organizzativa.

---

## 2. Tre cluster di lettura

Questa tripartizione è la prima lente utile per orientarsi, soprattutto nel confronto tra profili diversi.

| Cluster | Tratti | Cosa osservare |
|---------|--------|----------------|
| **Assetto interno** | `SCH`, `STI`, `MOT` | Quanto la persona è ordinata, orientata e vitalmente ingaggiata |
| **Assetto operativo** | `CDF`, `EFF`, `EFX` | Come lavora sotto pressione, con che ritmo e con quale capacità di chiusura |
| **Assetto sociale e manageriale** | `QNR`, `QLR`, `SVI`, `PAR` | Come gestisce responsabilità, correzione, empatia e presenza relazionale |

Alcune persone sono forti nell'assetto interno ma deboli nel sociale. Altre hanno una presenza relazionale forte ma poca struttura. Altre ancora producono risultati ma reggono male la tensione. Il disegno complessivo conta più del singolo punteggio massimo.

---

## 3. Come leggere i punteggi

Tutti i 10 tratti sono espressi su scala **0–200**. Le tre zone di lettura sono calcolate dal backend applicando un limite Out Point comune e una soglia Strength diversa per gruppo.

| Tratti | 🔴 Out Point | 🔵 Zona Stress | 🟢 Punto di Forza |
|--------|--------------|----------------|--------------------|
| `SCH`, `STI`, `MOT`, `CDF` | < 80 | 80–119 | ≥ 120 |
| `EFF`, `EFX` | < 80 | 80–169 | ≥ 170 |
| `QNR`, `QLR`, `SVI`, `PAR` | < 80 | 80–99 | ≥ 100 |

**Lettura per fasce assolute** (indicazione qualitativa indipendente da SCH):

| Fascia | Range | Caratterizzazione generale |
|--------|-------|----------------------------|
| Molto basso | < 80 | Zona critica; comportamento marcato nel polo basso del tratto |
| Medio-basso | 80–120 | Presenza variabile; dipende dal contesto e dai feedback |
| Medio-alto | 120–160 | Tratto presente e funzionale sul piano descrittivo |
| Alto | 160–200 | Tratto dominante; rischi sia in eccesso che per chi interagisce |

Queste fasce assolute sono descrittive e non determinano da sole il colore: per esempio `EFF = 160` può essere qualitativamente alto ma resta in Zona Stress fino a 169. SCH funge da **riferimento personale dinamico**: il grafico mostra il suo cerchio e il backend espone, per ogni tratto, la distanza da SCH (`schematicita_delta`). Un punteggio `MOT = 130` resta però un Punto di Forza sia con SCH 120 sia con SCH 150, perché la soglia normativa di MOT è 120.

---

## 4. Come leggere un profilo in 5 passaggi

| Passaggio | Cosa guardare | Perché conta |
|-----------|---------------|--------------|
| **1** | `SCH` | Dice quanto il profilo è strutturato e posiziona il cerchio personale di riferimento; non determina da solo i colori degli altri tratti |
| **2** | `STI`, `MOT`, `EFF`, `EFX` | Mostrano se la persona ha direzione, spinta, ritmo e capacità realizzativa |
| **3** | `CDF` | Dice se tutta quella spinta regge anche sotto pressione |
| **4** | `QNR` e `QLR` | Mostrano come la persona vive il dovere, la correzione e la leadership |
| **5** | `SVI` e `PAR` | Spiegano come entra in relazione: con empatia, con presenza sociale, o con entrambe |

Una buona lettura non cerca il tratto "più alto" in assoluto. Cerca il **disegno complessivo**: dove c'è allineamento, dove c'è compensazione, dove c'è attrito.

---

## 5. Mappa rapida dei 10 tratti

| Codice | Tratto | Nucleo psicologico | Big Five più vicino | Se alto e ben calibrato | Se in difetto |
|--------|--------|-------------------|---------------------|------------------------|---------------|
| `SCH` | Schematicità | Metodo, ordine, causalità, controllo | Bassa Apertura + Alta Coscienziosità | Struttura, stabilità, chiarezza | Dispersione, insicurezza, imprevedibilità |
| `STI` | Stile di vita | Progettualità, direzione, orizzonte futuro | Coscienziosità (autodisciplina) | Pianificazione, traiettoria chiara | Vivere alla giornata, improvvisazione |
| `MOT` | Motivazione | Spinta interna, entusiasmo, aspirazione | Basso Nevroticismo + Estroversione (entusiasmo) | Slancio, fiducia, senso di opportunità | Apatia, disillusione, dipendenza dal contesto |
| `CDF` | Capacità di fronteggiare | Tenuta emotiva, resilienza, gestione dello stress | Stabilità Emotiva (inverso Nevroticismo) | Calma, recupero, sangue freddo | Ansia, rimuginio, perdita di controllo |
| `EFF` | Efficienza | Energia, ritmo, volume di lavoro | Estroversione (livello di attività) | Produttività, velocità, dinamismo | Lentezza, pigrizia, procrastinazione |
| `EFX` | Efficacia | Determinazione, incisività, chiusura degli obiettivi | Coscienziosità (dutifulness, achievement) | Risultati, decisione, profondità | Dispersione, scarsa finalizzazione |
| `QNR` | Quantità responsabilità | Quota di responsabilità assunta, postura causativa | Estroversione (assertività) + Locus of control interno | Ownership, iniziativa, delega matura | Giustificazioni, scarico all'esterno |
| `QLR` | Qualità responsabilità | Modo in cui si esercita la responsabilità verso gli altri | Gradevolezza (trust, compliance) | Tolleranza, correzione costruttiva | Criticismo, pignoleria, irrigidimento |
| `SVI` | Spazio vitale | Empatia, spazio umano, accesso relazionale | Gradevolezza (warmth) + Apertura (valori sociali) | Apertura, contatto, sostegno | Distacco, chiusura, freddezza |
| `PAR` | Partecipazione | Presenza sociale, espressività, coinvolgimento | Estroversione (socievolezza, loquacità) | Visibilità, PR, attivazione sociale | Riservatezza, bassa esposizione |

---

## 6. SCH — Schematicità

### Definizione

La Schematicità è il **tratto-base del modello**: misura il grado di struttura cognitiva e comportamentale, la tendenza a organizzare il mondo secondo schemi stabili, a mantenere le proprie conclusioni anche sotto pressione, a ricercare ordine, causalità, prevedibilità. Include precisione, coerenza nelle opinioni e difficoltà a cambiare idea in modo impulsivo.

Il punteggio SCH ha un **doppio ruolo**: è classificato come gli altri tratti (`<80`, `80–119`, `≥120`) e funge da **riferimento personale dinamico** per interpretare la forma complessiva del profilo. Un individuo con SCH alto è intrinsecamente più strutturato: i suoi standard di riferimento per sé stesso possono essere più elevati. La posizione degli altri tratti rispetto a SCH è informativa, ma non stabilisce il loro colore.

**Big Five più vicino**: bassa Apertura all'Esperienza + alta Coscienziosità (facet: ordine, deliberatezza)

### Lettura per fasce

| Punteggio | Lettura qualitativa |
|-----------|---------------------|
| < 80 | Pensiero molto fluido, scarsa struttura cognitiva, forte impulsività nelle decisioni; improvvisazione continua |
| 80–120 | Equilibrio tra rigidità e adattabilità; accetta revisioni, ma con un quadro di riferimento proprio |
| 120–160 | Persona strutturata, precisa, difficile da convincere senza argomentazioni solide |
| 160–200 | Forte rigidità cognitiva: ordine prioritario, difficoltà ad accettare deviazioni dagli standard |

### Comportamenti caratteristici

**Alto SCH (> 140)**
- Mantiene le sue conclusioni anche sotto pressione altrui
- Si irrita se gli altri non rispettano ordine e precisione
- Valuta le conseguenze prima di agire
- Prepara il lavoro prima di partire, chiarisce i passaggi, riduce il caos anche per gli altri
- È descritto dagli altri come "rigido" o "schematico"

**Basso SCH (< 80)**
- Cambia idea rapidamente e d'impulso
- Tollera ambiguità e disordine senza disagio apparente
- Difficoltà a mantenere routines costanti
- Accetta facilmente le opinioni altrui, anche mettendo in dubbio le proprie

### Pro e Contro

| Aspetto | Alto SCH 🟢 Vantaggi | Alto SCH 🔴 Rischi |
|---------|----------------------|--------------------|
| **Affidabilità** | Coerente, prevedibile, mantiene standard elevati | Resistenza al cambiamento, difficoltà nell'innovazione |
| **Decisioni** | Ponderato, non si fa trascinare dagli umori del momento | Lentezza nell'adattarsi a nuove informazioni |
| **Relazioni** | Chiaro nelle aspettative, rispettato per la coerenza | Può essere percepito come inflessibile o intollerante |
| **Qualità lavoro** | Attenzione al dettaglio, correttezza procedurale | Rischio di perfezionismo paralizzante |

| Aspetto | Basso SCH 🟢 Vantaggi | Basso SCH 🔴 Rischi |
|---------|----------------------|--------------------|
| **Adattamento** | Flessibile, aperto a revisioni, gestisce il cambiamento | Incoerenza, imprevedibilità, mancanza di standard |
| **Creatività** | Aperto a soluzioni non convenzionali | Difficoltà a portare a termine progetti strutturati |
| **Relazioni** | Più accomodante, meno conflittuale | Poco affidabile nelle aspettative altrui |

### Interazioni chiave

| Interazione | Lettura utile | Rischio tipico |
|-------------|---------------|----------------|
| `SCH + STI` | La progettualità diventa concreta e ordinata | Senza `STI`, la struttura resta difensiva ma poco visionaria |
| `SCH + EFF` | Il ritmo si regge su metodo, non solo su energia | `EFF` alta con `SCH` bassa può sembrare frenesia |
| `SCH + EFX` | L'azione è disciplinata e orientata a chiudere | `EFX` alta con `SCH` bassa può diventare impulsiva |
| `SCH + PAR` | La comunicazione resta ancorata e credibile | `PAR` molto sopra `SCH` è letta come logorrea o partecipazione "di facciata" |

---

## 7. STI — Stile di Vita

### Definizione

Lo Stile di Vita non indica lo stile estetico o sociale, ma la **capacità di progettare il futuro, darsi una direzione e vivere anche il presente in funzione di una traiettoria**. È la misura dell'orientamento esistenziale: non quanto si lavori, ma quanto le proprie azioni siano orientate verso un progetto consapevole di lungo periodo.

Un STI alto produce una persona che collega il lavoro di oggi a un progetto più grande, ragiona per orizzonti di mesi o anni. Un STI basso produce scelte molto contestuali, poco coerenti tra loro.

**Big Five più vicino**: Coscienziosità (facet: autodisciplina, orientamento agli obiettivi) + componente di Stabilità Emotiva (la pianificazione riduce l'ansia)

### Lettura per fasce

| Punteggio | Lettura qualitativa |
|-----------|---------------------|
| < 80 | Assenza di direzione chiara; vive il presente senza progetto di vita; decide molto sul momento |
| 80–120 | Orientamento parziale: ha idee ma non struttura sistematica; cambia rotta con una certa frequenza |
| 120–160 | Buona visione del futuro, comportamenti allineati agli obiettivi; regge i progetti lunghi |
| 160–200 | Forte proiezione futura: ogni azione è letta in chiave strategica di lungo periodo; rischio di poca flessibilità |

### Comportamenti caratteristici

**Alto STI (> 140)**
- Pianifica il giorno successivo prima di dormire
- Le azioni presenti sono sempre collegate a un obiettivo futuro
- Ha chiaro come vuole essere ricordato dai propri cari e colleghi
- Evita cambi di lavoro frequenti: cerca coerenza di percorso
- Collega il lavoro di oggi a un progetto più grande, ragiona per orizzonte di mesi o anni

**Basso STI (< 80)**
- Non ha idee chiare per il proprio futuro
- Cambia spesso lavoro o contesto senza una logica di crescita
- Difficoltà a immaginare sé stesso a 5–10 anni
- Vive per le gratificazioni immediate; futuro percepito come nebbioso

### Pro e Contro

| Aspetto | Alto STI 🟢 Vantaggi | Alto STI 🔴 Rischi |
|---------|----------------------|--------------------|
| **Direzione** | Coerente nel percorso, difficile da deflettere, focalizzato | Rigidità di percorso: fatica a cogliere opportunità impreviste |
| **Motivazione** | Automotivazione sostenuta nel tempo | Frustrazione se il contesto cambia rapidamente |
| **Carriera** | Costruisce expertise progressiva, non disperde energie | Difficoltà in ambienti VUCA (volatili, incerti, complessi, ambigui) |
| **Relazioni** | Affidabile nei progetti condivisi | Può sembrare poco spontaneo o troppo "programmato" |

| Aspetto | Basso STI 🟢 Vantaggi | Basso STI 🔴 Rischi |
|---------|----------------------|--------------------|
| **Flessibilità** | Adattabile al cambiamento, opportunista positivo | Incapacità di costruire percorsi solidi |
| **Spontaneità** | Vive pienamente il presente | Bassa capacità di rinuncia differita |
| **Contesti** | Efficace in ambienti molto dinamici | Insoddisfazione cronica, mancanza di senso |

### Interazioni chiave

| Interazione | Lettura utile | Rischio tipico |
|-------------|---------------|----------------|
| `STI + MOT` | Desiderio e direzione si allineano; la persona vuole qualcosa e sa dove portarlo | `STI` alta con `MOT` bassa suggerisce che la persona sta costruendo una vita non allineata a ciò che vuole davvero |
| `STI + SCH` | Il progetto diventa realistico, non solo sognato | `STI` senza `SCH` può produrre piani fragili |
| `STI + EFX` | Il futuro immaginato viene tradotto in avanzamento reale | Con `EFX` bassa restano molte intenzioni e poche chiusure |
| `STI + SVI` | Il progetto tiene conto anche dei rapporti | `SVI` molto sopra `STI` può diventare invadenza relazionale non regolata |

---

## 8. MOT — Motivazione

### Definizione

La Motivazione misura il **tono motivazionale di fondo**: l'ottimismo rispetto ai propri risultati passati e alle opportunità future, la soddisfazione per ciò che si è ottenuto, la propensione a sentirsi capaci e fortunati. Non misura la quantità di impegno (quella è EFF), ma la **valenza emotiva** che la persona attribuisce alla propria traiettoria di vita.

Un MOT alto indica una persona che si racconta la propria storia in chiave positiva e proiettiva: vede opportunità, contagia il gruppo, riparte dopo una delusione senza spegnersi. Un MOT basso indica ruminazione, svalutazione dei risultati o rassegnazione.

**Big Five più vicino**: basso Nevroticismo (affetto positivo) + Estroversione (facet: entusiasmo, emozioni positive)

### Lettura per fasce

| Punteggio | Lettura qualitativa |
|-----------|---------------------|
| < 80 | Svalutazione cronica dei risultati; pessimismo; difficoltà a trovare energia propulsiva; apatia |
| 80–120 | Motivazione oscillante, dipende dal contesto e dai feedback esterni |
| 120–160 | Buona carica motivazionale; vede opportunità, riconosce i propri successi; slancio e fiducia |
| 160–200 | Fortissimo ottimismo, elevata autostima fondata sui risultati, visione del futuro molto positiva |

### Comportamenti caratteristici

**Alto MOT (> 140)**
- Parla spesso con orgoglio dei propri successi passati
- Vede molte opportunità nel futuro, anche in periodi difficili
- Si sente generalmente felice senza bisogno di motivi specifici
- Desidera un grande successo e ci crede attivamente
- Promette molto, alza il tono dell'ambizione; rischio di correre più della struttura reale

**Basso MOT (< 80)**
- Fatica a riconoscere i propri risultati come "vittorie"
- Tende a minimizzare i successi e amplificare i fallimenti
- Scarsa proiezione ottimistica al futuro; bassa energia motivazionale autonoma
- Interpreta il futuro più come peso che come spazio

### Pro e Contro

| Aspetto | Alto MOT 🟢 Vantaggi | Alto MOT 🔴 Rischi |
|---------|----------------------|--------------------|
| **Resilienza** | Si rialza dai fallimenti più rapidamente | Può sovrastimare le proprie capacità (eccesso di ottimismo) |
| **Leadership** | Trasmette energia e visione positiva al team | Può sottovalutare rischi reali; bias dell'ottimismo |
| **Performance** | Correlazione positiva con risultati di lavoro | Difficoltà ad accettare feedback critici costruttivi |
| **Benessere** | Alta soddisfazione di vita, bassa tendenza depressiva | Può diventare instabile se la realtà delude le aspettative elevate |

| Aspetto | Basso MOT 🟢 Vantaggi | Basso MOT 🔴 Rischi |
|---------|----------------------|--------------------|
| **Realismo** | Valutazione più sobria dei rischi | Autocensura, rinuncia prematura alle ambizioni |
| **Cautela** | Non si espone inutilmente | Difficoltà a trovare senso e direzione |
| **Team** | Meno incline a "trascinare" gli altri in avventure rischiose | Scarsa energia propulsiva per sé e per il gruppo |

### Interazioni chiave

| Interazione | Lettura utile | Rischio tipico |
|-------------|---------------|----------------|
| `MOT + STI` | La persona vuole qualcosa e sa dove portarlo; desiderio e direzione si allineano | Disallineamento tra desiderio e percorso; percorso coerente ma poco sentito |
| `MOT + CDF` | L'entusiasmo regge anche sotto pressione; motivazione antifragile | `MOT` alta con `CDF` bassa produce entusiasmo fragile che crolla alla prima pressione |
| `MOT + EFF` | La spinta si traduce in ritmo e lavoro | Senza `EFF`, la motivazione resta più narrativa che operativa |
| `MOT + EFX` | L'energia interna arriva fino al risultato | Senza `EFX`, il soggetto può immaginare molto e finalizzare poco |

---

## 9. CDF — Capacità di Fronteggiare

### Definizione

La Capacità di Fronteggiare misura la **stabilità emotiva e la resistenza allo stress**: quanto una persona riesce a mantenere il controllo in situazioni difficili, senza drammatizzare, senza perdere la lucidità, senza essere assalita dall'ansia. È il tratto di **resilienza emotiva** del sistema. Include la qualità del sonno come indicatore fisiologico di equilibrio.

Un CDF alto è una persona che non si fa "mangiare" dai problemi: riceve una critica, la processa, decide cosa farne e non si disorganizza. Un CDF basso indica vulnerabilità emotiva, reattività eccessiva, tendenza al pensiero catastrofista e al rimuginio.

**Big Five più vicino**: Stabilità Emotiva (inverso del Nevroticismo)

### Lettura per fasce

| Punteggio | Lettura qualitativa |
|-----------|---------------------|
| < 80 | Alta vulnerabilità emotiva; frequenti stati d'ansia, perdita di controllo, tendenza a drammatizzare |
| 80–120 | Gestione emotiva variabile; può essere in difficoltà sotto forte pressione |
| 120–160 | Buona stabilità: affronta i problemi senza catastrofizzare, mantiene lucidità |
| 160–200 | Grande equilibrio emotivo: non si altera, non "vede nero", gestisce bene l'incertezza |

### Comportamenti caratteristici

**Alto CDF (> 140)**
- Si addormenta facilmente e dorme serenamente
- Non rimugina sulle situazioni gestite male
- Non si altera senza motivo
- Non si sente attaccato personalmente quando criticano il suo operato
- Può apparire freddo o poco impressionabile anche in situazioni dove gli altri si agitano

**Basso CDF (< 80)**
- Spesso in tensione senza un motivo preciso
- Perde il controllo della situazione nei momenti di crisi
- Tende a drammatizzare i problemi, a "vedere nero"
- Si altera facilmente; ripensa a lungo alle situazioni che non ha affrontato bene
- Vive il giudizio come attacco personale, perde lucidità quando la pressione sale

### Pro e Contro

| Aspetto | Alto CDF 🟢 Vantaggi | Alto CDF 🔴 Rischi |
|---------|----------------------|--------------------|
| **Pressione** | Mantiene lucidità in crisi; ottimo in ambienti ad alta tensione | Può sottovalutare segnali di allerta emotivi (eccessivo distacco) |
| **Decisioni** | Non si lascia condizionare dall'ansia; pensa chiaramente | Può essere percepito come "freddo" o poco empatico |
| **Leadership** | Trasmette calma e sicurezza al team | Rischio di non percepire lo stress altrui |
| **Salute** | Bassa incidenza di sintomi psicosomatici da stress | — |

| Aspetto | Basso CDF 🟢 Vantaggi | Basso CDF 🔴 Rischi |
|---------|----------------------|--------------------|
| **Vigilanza** | Maggiore attenzione ai rischi; utile in contesti di controllo qualità | Tende ad amplificare i rischi oltre la loro portata reale |
| **Empatia** | Più sintonizzato sullo stress altrui | Difficoltà a reggere ruoli di responsabilità elevata |
| **Feedback** | Più sensibile alle critiche | Sotto pressione può compromettere performance e relazioni |

### Interazioni chiave

| Interazione | Lettura utile | Rischio tipico |
|-------------|---------------|----------------|
| `CDF + MOT` | La motivazione non crolla al primo urto; entusiasmo resiliente | `MOT` senza `CDF` si spegne facilmente alla prima difficoltà |
| `CDF + QLR` | Si corregge senza avvelenare la relazione | `CDF` bassa con `QLR` bassa genera rancore e criticismo |
| `CDF + QNR` | La persona resta causativa anche nelle difficoltà | Se entrambe sono basse, prevale la lettura da vittima |
| `CDF + EFX` | La determinazione non degenera in scontro nervoso | `EFX` alta con `CDF` bassa può diventare forza che esplode |

---

## 10. EFF — Efficienza

### Definizione

L'Efficienza misura la **quantità di energia fisica e lavorativa**: il ritmo naturale, la propensione all'azione, la velocità operativa, la capacità di fare molte cose. È il tratto della "motorizzazione": quanto il motore gira veloce.

Non dice nulla sulla qualità dell'output (quella è EFX), ma sulla *quantità di lavoro* che una persona è biologicamente e psicologicamente orientata a produrre. Include segnali fisici come il ritmo del pasto, il risveglio mattutino, la preferenza per il movimento.

**Big Five più vicino**: Estroversione (facet: livello di attività) + componente di Personalità di Tipo A

### Lettura per fasce

| Punteggio | Lettura qualitativa |
|-----------|---------------------|
| < 80 | Ritmo lento, preferisce tempi distesi, non ama il lavoro intensivo come norma |
| 80–120 | Ritmo nella media: attivo quando serve, ma non trainato dall'energia |
| 120–160 | Alta produttività, lavora sodo come standard, sveglio e dinamico |
| 160–200 | Fortissima spinta energetica: sempre attivo, ritmo sostenuto, difficoltà a "staccare" |

### Comportamenti caratteristici

**Alto EFF (> 140)**
- Lavora sodo come norma, non come eccezione
- Si sveglia presto e mantiene ritmo costante durante la giornata
- Mangia velocemente, si muove a piedi quando può
- Tiene ritmi alti, chiude molto volume e dà al team la sensazione di movimento
- Corre, salta passaggi, genera accelerazione anche dove servirebbe pausa o riflessione

**Basso EFF (< 80)**
- Preferisce ritmi lenti e compiti sedentari
- Non si identifica nella norma del "lavoro duro"
- Maggiore tolleranza per le scadenze non rispettate
- Parte lentamente, rimanda, fa fatica a sostenere costanza e volume

### Pro e Contro

| Aspetto | Alto EFF 🟢 Vantaggi | Alto EFF 🔴 Rischi |
|---------|----------------------|--------------------|
| **Produttività** | Alta output quantitativo; affidabile su volumi di lavoro | Rischio burnout se non bilanciato da CDF alto e riposo |
| **Iniziativa** | Prende in mano le situazioni, non aspetta | Può "travolgere" collaboratori con ritmi più lenti |
| **Affidabilità** | Consegna in tempo, rispetta le scadenze | Quantità non sempre = qualità (rischio se EFX è basso) |
| **Leadership** | Trasmette energia e senso di urgenza | Impazienza, intolleranza per i tempi altrui |

| Aspetto | Basso EFF 🟢 Vantaggi | Basso EFF 🔴 Rischi |
|---------|----------------------|--------------------|
| **Ponderazione** | Lavora con calma, meno errori da fretta | Può essere percepito come poco proattivo |
| **Salute** | Minore rischio cardiovascolare da stress cronico | Scarsa produttività in contesti che richiedono ritmo sostenuto |
| **Collaborazione** | Più paziente con i ritmi altrui | Difficoltà in ambienti ad alta velocità operativa |

### Interazioni chiave

| Interazione | Lettura utile | Rischio tipico |
|-------------|---------------|----------------|
| `EFF + EFX` | Volume e finalizzazione si sostengono a vicenda; produttività reale | `EFF` alta e `EFX` bassa produce molto movimento ma pochi esiti |
| `EFF + SCH` | La velocità resta leggibile e ripetibile | Senza `SCH`, il ritmo può diventare disordinato |
| `EFF + MOT` | L'energia ha carburante interno | Senza `MOT`, l'efficienza si logora nel tempo |
| `EFF + CDF` | Alta attivazione senza collasso nervoso | `EFF` alta con `CDF` bassa può assomigliare a iperattivazione stressata |

---

## 11. EFX — Efficacia

### Definizione

L'Efficacia indica la **qualità e completezza del lavoro**: la tendenza a portare a termine ogni incarico, a fare le cose meglio degli altri, ad occuparsi dei dettagli, a seguire un problema finché non è risolto. È la misura dell'"eccellenza operativa" e della determinazione ad arrivare al risultato.

A differenza di EFF (che misura la velocità del motore), EFX misura la **qualità dell'output**. Una persona con alto EFX lavora finché il lavoro è fatto bene, non finché è fatto in fretta. Include anche la volontà di prendere posizione e non disperdere le energie su fronte aperto.

**Big Five più vicino**: Coscienziosità (facet: orientamento al risultato, diligenza, ordine)

### Lettura per fasce

| Punteggio | Lettura qualitativa |
|-----------|---------------------|
| < 80 | Tendenza a lasciare lavori incompleti; scarsa attenzione al dettaglio; dispersione |
| 80–120 | Completamento buono ma non sistematico; qualità variabile |
| 120–160 | Forte orientamento alla qualità; finisce ciò che inizia; cura i dettagli |
| 160–200 | Perfezionista: non si accontenta, vuole fare meglio di tutti, segue ogni problema alla radice |

### Comportamenti caratteristici

**Alto EFX (> 140)**
- Non abbandona mai un incarico prima di averlo completato
- Ama occuparsi dei dettagli
- Segue un problema finché non è risolto
- Vuole fare le cose meglio degli altri e ritiene importante dare sempre il meglio di sé
- È disposto anche a scontrarsi pur di portare avanti le proprie idee

**Basso EFX (< 80)**
- Abbandona facilmente un incarico se non lo ha portato a termine
- Preferisce la quantità alla qualità
- Difficoltà con i dettagli e le revisioni sistematiche
- Apre molte cose, ne porta poche a compimento, evita il punto di rottura necessario per decidere

### Pro e Contro

| Aspetto | Alto EFX 🟢 Vantaggi | Alto EFX 🔴 Rischi |
|---------|----------------------|--------------------|
| **Qualità** | Output eccellente; zero lavori incompleti | Perfezionismo bloccante; difficoltà a delegare |
| **Affidabilità** | Ci si può fidare sulla consegna completa e accurata | Tempi più lunghi se cerca sempre il "meglio" |
| **Innovazione** | Trova soluzioni multiple a ogni problema | Può eccedere in analisi evitando decisioni rapide |
| **Conflitti** | Difende le proprie idee fino in fondo | Può essere percepito come testardo o inflessibile |

| Aspetto | Basso EFX 🟢 Vantaggi | Basso EFX 🔴 Rischi |
|---------|----------------------|--------------------|
| **Velocità** | Avanza rapidamente senza bloccarsi sui dettagli | Errori per superficialità; incompletezza strutturale |
| **Agilità** | Sa "staccare" da un task per spostarsi su un altro | Affidabilità ridotta su commesse di alta qualità |
| **Collaborazione** | Meno esigente con gli altri | Lavori lasciati a metà, insoddisfazione dei clienti/colleghi |

### Interazioni chiave

| Interazione | Lettura utile | Rischio tipico |
|-------------|---------------|----------------|
| `EFX + EFF` | Profondità e ritmo costruiscono produttività vera | Volume senza chiusura o chiusura senza forza |
| `EFX + QNR` | Ownership e spinta al risultato sostengono leadership | Coppia potente ma facile all'accentramento |
| `EFX + SCH` | La determinazione poggia su metodo | Senza `SCH` può sembrare decisionismo impulsivo |
| `EFX + SVI/PAR` | La spinta diventa anche persuasione e influenza | Senza `SVI` o con `PAR` troppo alta, l'efficacia può apparire pressione più che guida |

---

## 12. QNR — Quantità di Responsabilità

### Definizione

La Quantità di Responsabilità misura **quanta responsabilità una persona vuole e crede di poter esercitare**: il locus of control interno, la fiducia in sé stessa come agente che può cambiare le cose, la propensione all'autorità e alla leadership. Include la tendenza a giudicarsi e giudicare gli altri per i risultati, non per l'impegno.

Nei materiali interni emerge come asse "causa vs effetto": un QNR alto è una persona che crede profondamente di poter influenzare il proprio destino e quello degli altri. Un QNR basso è una persona che tende ad attribuire gli esiti a fattori esterni (mercato, fortuna, altri), e che reagisce con giustificazioni e scarico piuttosto che con iniziativa.

**Big Five più vicino**: Locus of Control Interno + Dominanza (Estroversione, facet: assertività)

### Lettura per fasce

| Punteggio | Lettura qualitativa |
|-----------|---------------------|
| < 80 | Forte locus of control esterno; sente di avere poco potere sulla propria situazione |
| 80–120 | Bilanciamento tra fiducia in sé e riconoscimento dei limiti contestuali |
| 120–160 | Alta fiducia in sé stessa come agente; assume responsabilità, dà direzioni |
| 160–200 | Fortissimo senso di controllo; si ritiene capace di risolvere qualunque problema |

### Comportamenti caratteristici

**Alto QNR (> 140)**
- Crede che un individuo possa cambiare la società
- Quando dà un comando, si aspetta che venga eseguito
- Si valuta e valuta gli altri sui risultati, non sull'impegno
- Si ritiene più capace degli altri
- Non attribuisce i propri limiti alla crisi economica o all'ambiente

**Basso QNR (< 80)**
- Sente che l'ambiente ostacola il raggiungimento degli obiettivi
- Delega facilmente autorità e decisioni
- Giudica le persone per l'impegno, non solo per i risultati
- Difficoltà a esercitare autorità esplicita; tendenza a spiegare i problemi con colpe esterne

### Pro e Contro

| Aspetto | Alto QNR 🟢 Vantaggi | Alto QNR 🔴 Rischi |
|---------|----------------------|--------------------|
| **Leadership** | Assume responsabilità, guida, non aspetta che qualcuno risolva | Tendenza a sovrastimare le proprie capacità di controllo |
| **Performance** | Proattivo, orientato ai risultati, non subisce il contesto | Difficoltà ad accettare i limiti reali (propri e del contesto) |
| **Accountability** | Assume responsabilità propria e altrui | Può diventare oppressivo verso chi ha meno fiducia in sé |
| **Motivazione** | Alta motivazione intrinseca, non dipende da altri | Bassa tolleranza per l'incompetenza altrui |

| Aspetto | Basso QNR 🟢 Vantaggi | Basso QNR 🔴 Rischi |
|---------|----------------------|--------------------|
| **Umiltà** | Riconosce i propri limiti; utile in team dove conta la collaborazione | Passività; aspetta che gli altri decidano |
| **Realismo** | Valutazione più accurata dei fattori di contesto | Difficoltà a prendere iniziative autonome |
| **Team** | Non "soverchia" gli altri con la propria autorità | Dipendenza da direttive esterne; scarsa iniziativa |

### Interazioni chiave

| Interazione | Lettura utile | Rischio tipico |
|-------------|---------------|----------------|
| `QNR + QLR` | Leadership forte ma tollerante; autorevolezza matura | `QNR` alta con `QLR` bassa produce capi duri, critici o punitivi |
| `QNR + EFX` | Orientamento a prendersi carico e a chiudere | Coppia ad alto impatto, ma può diventare accentratrice |
| `QNR + SCH` | Il senso di responsabilità si traduce in struttura e delega | Senza `SCH`, la responsabilità può diventare controllo nervoso |
| `QNR + CDF` | La persona resta causativa anche quando pressata | `QNR` bassa con `CDF` bassa è una delle combinazioni più fragili del sistema |

---

## 13. QLR — Qualità di Responsabilità

### Definizione

La Qualità di Responsabilità misura la **qualità dell'atteggiamento verso gli altri**: quanto una persona è tollerante, non giudicante, capace di accettare gli errori altrui senza sistematicamente evidenziarli o condannarli. È la misura dell'"umanità" nel rapporto con le persone.

Nei materiali interni coincide con tolleranza, pazienza correttiva, capacità di insegnare senza distruggere, assenza di criticismo sterile. Non è una misura di "bontà" assoluta: un QLR basso può essere funzionale in ruoli di controllo qualità o audit. Ma nelle relazioni interpersonali, un QLR basso porta a conflitti, tensioni e clima negativo.

**Big Five più vicino**: Gradevolezza (Agreeableness) — facet: fiducia, altruismo, compliance

### Lettura per fasce

| Punteggio | Lettura qualitativa |
|-----------|---------------------|
| < 80 | Alta critica, intolleranza, tendenza a sottolineare gli errori altrui sistematicamente |
| 80–120 | Equilibrio tra esigenza e comprensione; critica quando necessario |
| 120–160 | Buona tolleranza; accetta gli errori degli altri, evita i conflitti inutili |
| 160–200 | Alta accettazione degli altri; difficoltà a confrontarsi in modo diretto su errori e dispute |

### Comportamenti caratteristici

**Alto QLR (> 140)**
- Tollera gli errori altrui senza dover necessariamente farli notare
- Accetta mal volentieri le dispute; preferisce trovare accordi
- Non si ritiene in grado di individuare sempre dove sbagliano gli altri
- Ha una visione benevola delle persone
- Corregge l'errore senza umiliare, distingue il fatto dalla persona e insegna con pazienza

**Basso QLR (< 80)**
- Segnala sistematicamente gli errori altrui ("se uno sbaglia bisogna farlo notare")
- Critico verso le persone; le descrive come peggiori di come si presentano
- Difficoltà ad accettare il torto nelle dispute
- Tende a individuare chiaramente le responsabilità degli altri
- Punta il dito, si irrigidisce sui dettagli, perde il quadro generale e lascia strascichi relazionali

### Pro e Contro

| Aspetto | Alto QLR 🟢 Vantaggi | Alto QLR 🔴 Rischi |
|---------|----------------------|--------------------|
| **Clima** | Crea ambienti sereni; riduce conflitti interpersonali | Evita feedback necessari; copre problemi che andrebbero affrontati |
| **Relazioni** | Facile da frequentare; genera fiducia e apertura | Può essere sfruttato o non far rispettare gli standard |
| **Team** | Coesione del gruppo, senso di sicurezza psicologica | Difficoltà a gestire situazioni che richiedono confronto duro |
| **Leadership** | Capo empatico, percepito come giusto | Difficoltà a dare feedback negativi, a licenziare, a fare audit |

| Aspetto | Basso QLR 🟢 Vantaggi | Basso QLR 🔴 Rischi |
|---------|----------------------|--------------------|
| **Qualità** | Mantiene standard elevati attraverso il confronto diretto | Clima tossico se la critica diventa sistematica e personale |
| **Efficacia** | Gli errori vengono identificati e corretti | Difficoltà nelle relazioni, isolamento sociale |
| **Audit** | Ottimo in ruoli di controllo e compliance | Può essere percepito come demotivante e oppressivo |

### Interazioni chiave

| Interazione | Lettura utile | Rischio tipico |
|-------------|---------------|----------------|
| `QLR + QNR` | Responsabilità con autorevolezza non distruttiva | La discesa di `QLR` è spesso il punto in cui la leadership si indurisce |
| `QLR + SVI` | La correzione resta umana, empatica, motivante | Senza `SVI`, la tolleranza può restare formale ma fredda |
| `QLR + SCH` | Precisione più equità | `SCH` alta con `QLR` bassa è un profilo da rigidità critica |
| `QLR + CDF` | Basso rancore e più freddezza costruttiva | `QLR` bassa con `CDF` bassa alimenta gruppi informali distruttivi |

---

## 14. SVI — Spazio Vitale

### Definizione

Lo Spazio Vitale misura l'**ampiezza e profondità dello spazio relazionale**: quanto una persona è orientata verso gli altri, quanto è interessata alla loro vita, ai loro bisogni, al loro giudizio. Include fedeltà, riservatezza nelle confidenze, desiderio di aiutare, curiosità verso la sfera personale altrui.

Non è una misura di estroversione (quella è PAR): una persona con alto SVI può essere introvertita ma profondamente coinvolta nei rapporti significativi che sceglie. SVI misura la *profondità e ampiezza dell'interesse per l'altro*, non la visibilità sociale. Nei materiali viene avvicinato al concetto di empatia autentica, accesso emotivo, capacità di "far aprire" le persone.

**Big Five più vicino**: Gradevolezza (warmth, altruismo) + Estroversione (facet: calore) + Apertura all'esperienza (facet: valori sociali)

### Lettura per fasce

| Punteggio | Lettura qualitativa |
|-----------|---------------------|
| < 80 | Orientamento prevalentemente su sé stesso; poco interesse per la sfera privata degli altri |
| 80–120 | Interesse moderato per gli altri; selettivo nelle relazioni di profondità |
| 120–160 | Forte orientamento verso gli altri; fedeltà, cura, attenzione ai bisogni altrui |
| 160–200 | Il benessere degli altri è centrale: lavora per aiutare, tiene molto al giudizio altrui |

### Comportamenti caratteristici

**Alto SVI (> 140)**
- Lavora soprattutto perché gli piace aiutare gli altri
- Tiene molto al giudizio degli altri nei suoi confronti
- È solito mantenere le confidenze ricevute
- Vuole capire cosa vogliono gli altri; si interessa dei loro fatti personali
- È fedele nelle relazioni; mette a proprio agio, capisce il clima umano e fa parlare anche persone chiuse

**Basso SVI (< 80)**
- Distaccato nei confronti di chi non conosce molto bene
- Non si fida delle apparenze ("non fidarsi delle apparenze" come principio)
- Poco interessato ai fatti personali degli altri
- Il giudizio degli altri non è prioritario; resta freddo, distante, poco leggibile

### Pro e Contro

| Aspetto | Alto SVI 🟢 Vantaggi | Alto SVI 🔴 Rischi |
|---------|----------------------|--------------------|
| **Relazioni** | Costruisce legami profondi e duraturi; alta fedeltà | Può essere eccessivamente coinvolto nelle problematiche altrui |
| **Team** | Genera coesione, cura il benessere del gruppo | Rischio di favorire persone a scapito delle performance |
| **Leadership** | Percepito come umano, empatico, presente | Difficoltà a prendere decisioni "fredde" che impattano le persone |
| **Networking** | Rete di relazioni fedele e solida | Sovraccarico emotivo da eccessiva prossimità agli altri |

| Aspetto | Basso SVI 🟢 Vantaggi | Basso SVI 🔴 Rischi |
|---------|----------------------|--------------------|
| **Obiettività** | Decisioni meno condizionate dai rapporti personali | Percepito come distante, freddo, poco disponibile |
| **Confini** | Mantiene separazione sana lavoro/vita privata | Difficoltà a costruire fiducia e coesione nel team |
| **Efficienza** | Non si distrae dalle problematiche interpersonali | Isolamento relazionale; rete sociale fragile |

### Interazioni chiave

| Interazione | Lettura utile | Rischio tipico |
|-------------|---------------|----------------|
| `SVI + PAR` | Socialità con calore umano; la coppia più vicina all'area PR del modello | Senza `SVI`, la partecipazione può diventare solo rumore |
| `SVI + QLR` | Si corregge sostenendo l'altro; la correzione resta umana e motivante | Senza `QLR`, l'empatia non basta a evitare conflitti tossici |
| `SVI + STI` | Il progetto di vita include veramente le persone | `SVI` molto sopra `STI` può portare a invadenza se la parte relazionale non è ben regolata |
| `SVI + CDF` | Vicinanza emotiva senza farsi travolgere | `SVI` alta con `CDF` bassa può rendere troppo permeabili agli stati altrui |

---

## 15. PAR — Partecipazione

### Definizione

La Partecipazione misura l'**apertura comunicativa e l'estroversione espressiva**: quanto una persona è diretta, quanto si esprime senza riserve, quanto partecipa attivamente alle conversazioni anche con persone poco conosciute, quanto sente il bisogno di dire la propria. Nei materiali viene avvicinata alle Public Relations.

A differenza di SVI (che misura la profondità dell'interesse per gli altri), PAR misura la *quantità e direttezza della comunicazione*. Una persona con alto PAR esprime sé stessa; una con alto SVI si interessa all'altro. Le due cose possono coesistere (coinvolgimento credibile) o scindersi (socialità superficiale o empatia non espressa).

**Big Five più vicino**: Estroversione (facet: assertività, loquacità, socievolezza)

### Lettura per fasce

| Punteggio | Lettura qualitativa |
|-----------|---------------------|
| < 80 | Molto riservato; ha bisogno di conoscere bene prima di aprirsi; comunicazione prudente |
| 80–120 | Comunicazione selettiva: aperto in contesti familiari, più cauto con sconosciuti |
| 120–160 | Comunicatore diretto ed estroverso; partecipa attivamente alle discussioni |
| 160–200 | Molto estroverso: parla con tutti, dice sempre quello che pensa, difficile trattenersi |

### Comportamenti caratteristici

**Alto PAR (> 140)**
- Diretto nel modo di comunicare
- Scambia due chiacchiere con chiunque, anche in treno o dal barbiere
- Dice sempre quello che pensa; non ha remore a farsi conoscere per quello che è
- Gli altri lo descrivono come estroverso e determinato nella comunicazione
- Entra in stanza e attiva il gruppo, parla con facilità e mette in circolo energia sociale

**Basso PAR (< 80)**
- Ha bisogno di conoscere bene una persona prima di aprire una comunicazione anche banale
- Tende a non dire sempre la propria opinione
- Preferisce ascoltare piuttosto che parlare
- È percepito come riservato o discreto; si espone poco e fatica ad agganciare rapidamente persone nuove

### Pro e Contro

| Aspetto | Alto PAR 🟢 Vantaggi | Alto PAR 🔴 Rischi |
|---------|----------------------|--------------------|
| **Comunicazione** | Chiaro, diretto, non lascia dubbi sulle proprie posizioni | Può risultare invadente o non lasciare spazio agli altri |
| **Networking** | Facile costruire nuove relazioni; rete ampia | Superficialità: molte relazioni ma poca profondità (se SVI è basso) |
| **Leadership** | Visibile, presente, influente nella discussione | Può dominare le conversazioni, impedire la partecipazione altrui |
| **Vendita/persuasione** | Ottimo in ruoli commerciali e di influenza | Impulsività comunicativa; difficoltà ad ascoltare |

| Aspetto | Basso PAR 🟢 Vantaggi | Basso PAR 🔴 Rischi |
|---------|----------------------|--------------------|
| **Ascolto** | Ottimo ascoltatore; fa sentire l'altro al centro | Poco visibile; rischio di essere ignorato in ambienti competitivi |
| **Riflessione** | Parla poco ma in modo ponderato | Difficoltà in ruoli che richiedono presentazione pubblica o negoziazione |
| **Diplomazia** | Non crea tensioni con dichiarazioni impulsive | Idee non espresse = opportunità perse |

### Interazioni chiave

| Interazione | Lettura utile | Rischio tipico |
|-------------|---------------|----------------|
| `PAR + SVI` | Simpatia + empatia = coinvolgimento credibile; la coppia più vicina all'area PR del modello | Senza `SVI`, la partecipazione può diventare solo rumore sociale |
| `PAR + SCH` | L'espressione resta ordinata e contestuale | `PAR` dovrebbe stare dentro `SCH`: se no può indicare esposizione non sufficientemente ancorata |
| `PAR + EFX` | La comunicazione diventa persuasiva e spinge all'azione | Con `EFX` alta ma poca `SVI`, il tono può essere pressante |
| `PAR + QLR` | Si parla molto senza ferire o interrompere troppo | Se `QLR` scende, la partecipazione può diventare invasiva o polemica |

---

## 16. Interazioni trasversali principali

Nessun tratto va letto in isolamento. Le combinazioni rivelano profili dinamici molto diversi tra loro.

### Mappa delle interazioni principali

| Coppia | Tipo di interazione | Cosa produce quando è bilanciata | Rischio tipico se sbilanciata |
|--------|---------------------|----------------------------------|-------------------------------|
| `SCH + STI` | Amplificazione | Progettualità concreta e ordinata | Piani belli ma fragili, oppure ordine senza direzione |
| `SCH + EFX` | Incisività disciplinata | Determinazione che poggia su metodo | Decisionismo rigido o impulsivo |
| `SCH + PAR` | Comunicazione ancorata | Espressione ordinata e credibile | Logorrea, espressività poco ancorata |
| `SCH + CDF` | Complementarità strutturale | Standard elevati sostenuti da stabilità | SCH alto + CDF basso = stress da rigidità |
| `STI + MOT` | Energia con direzione | Vita orientata verso ciò che si desidera davvero | Percorso coerente ma poco sentito, oppure desiderio senza rotta |
| `MOT + CDF` | Resilienza | Motivazione antifragile, entusiasmo che regge | Entusiasmo che crolla appena cresce la pressione |
| `EFF + EFX` | Equilibrio quantità/qualità | Produttività reale | Tanto fare senza chiudere, o volere chiudere senza energia |
| `EFF + CDF` | Rischio burnout | Alta produzione + stabilità emotiva | EFF alto + CDF basso = burnout probabile |
| `QNR + QLR` | Stile di comando | Autorevolezza matura: esigente ma umano | Responsabilità aggressiva oppure tolleranza senza presa |
| `QNR + EFX` | Eccellenza con responsabilità | Ownership e spinta al risultato; leadership efficace | Coppia molto efficace, ma può accentrare |
| `QNR + CDF` | Responsabilità che regge | Postura causativa anche sotto pressione | Postura da vittima o reattività eccessiva |
| `SVI + PAR` | Profondità vs ampiezza relazionale | Relazione calda e visibile; socialità con calore | Socialità superficiale o empatia poco espressa |
| `SVI + QLR` | Relazionalità completa | Correzione umana e coaching | Relazioni calde ma poco contenitive, oppure correzione fredda |
| `STI + EFX` | Visione che diventa risultato | Futuro progettato che si traduce in avanzamento reale | Futuro progettato ma non eseguito |
| `MOT + EFF` | Slancio operativo | Entusiasmo che si vede nei ritmi e nel lavoro | Entusiasmo raccontato ma poco tradotto in azione |

### Profili compositi ricorrenti

| Pattern | Combinazione tipica | Lettura |
|---------|---------------------|---------|
| Strutturato ma poco acceso | `SCH` e `STI` buone, `MOT` o `EFF` basse | Persona ordinata e affidabile, ma con poco slancio o poco ritmo |
| Trascinatore poco regolato | `PAR`, `SVI`, `EFX` alte, `SCH` o `QLR` basse | Sa coinvolgere e spingere, ma può invadere, forzare o parlare troppo |
| Operativo fragile sotto pressione | `EFF` ed `EFX` buone, `CDF` bassa | Produce e chiude, ma tende a irrigidirsi o esplodere quando aumenta lo stress |
| Causativo duro | `QNR` alta, `QLR` bassa, spesso `SCH` alta | Si prende il peso delle cose ma corregge in modo rigido, critico o accentratore |
| Esecutore brillante | `EFF↑ + EFX↑ + SCH↑ + CDF↑` | Estremamente produttivo, alta qualità, standard elevati, stabilità emotiva. Rischio: difficoltà a delegare |
| Leader carismatico | `QNR↑ + PAR↑ + MOT↑ + CDF↑` | Alta fiducia in sé, comunicativo, ottimista e stabile. Rischio: può sopravvalutare sé stesso |
| Coach e mentore | `SVI↑ + QLR↑ + CDF↑ + PAR↑` | Grande interesse per le persone, tollerante, stabile. Rischio: difficoltà nelle scelte difficili |
| Stratega silente | `STI↑ + SCH↑ + QNR↑ + PAR↓` | Visione di lungo periodo, struttura alta, influenza discreta. Rischio: idee non comunicate |

---

## 17. Tensioni strutturali da monitorare

Alcune combinazioni sono naturalmente in tensione e possono generare incoerenza comportamentale o disagio cronico. Non sono diagnosi: sono segnali operativi da leggere nel contesto.

| Tensione | Descrizione |
|----------|-------------|
| `EFF↑ vs CDF↓` | Produce molto ma non regge il ritmo emotivamente. Cicli di iperattività e collasso |
| `QNR↑ vs QLR↓` | Vuole controllare e dirigere, ma è critico e poco tollerante. Rischio di stile autoritario |
| `MOT↑ vs STI↓` | Ottimismo senza direzione. Energia che si disperde in mille iniziative senza continuità |
| `SCH↑ vs CDF↓` | Standard rigidi senza la stabilità per sostenerli. Stress da aspettative non raggiunte |
| `SVI↑ vs PAR↓` | Vuole stare vicino agli altri ma fatica a comunicarlo apertamente. Relazioni non espresse |
| `EFX↑ vs EFF↓` | Vuole fare le cose benissimo ma non ha l'energia per mantenerlo nel tempo |
| `QNR↑ vs STI↓` | Alta autoreferenzialità senza progetto: sente di poter fare tutto ma non sa cosa fare |
| `SCH↑ vs QLR↓` | Standard rigidi + critica sistematica = perfezionista giudicante; clima pesante |
| `QLR↓ vs CDF↓` | La combinazione più erosiva: rancore non elaborato + reattività emotiva = conflitti cronici e gruppi informali distruttivi |

---

## 18. Euristiche interpretative

Queste regole compaiono nei materiali interni. Vanno trattate come **euristiche di lavoro**, non come verità psicometriche dimostrate.

| Euristica | Lettura prudente |
|-----------|-----------------|
| `SCH` si guarda per prima | È il riferimento dinamico del profilo e il suo cerchio rende visibili gli scostamenti; i colori seguono invece le soglie normative per gruppo |
| `STI`, `EFF`, `EFX` possono stare sopra `SCH` | Quando succede, spesso indicano spinta progettuale e operativa sana |
| `PAR` dovrebbe stare dentro `SCH` | Se no può indicare esposizione non sufficientemente ancorata, loquacità o partecipazione "di facciata" |
| `STI` alta + `MOT` bassa | La persona progetta una vita o un lavoro non coerenti con il proprio desiderio profondo |
| `QNR` in rosso | Viene collegata a scarico, giustificazioni e permalosità |
| `QLR` bassa | Viene associata a criticismo, puntiliosità e perdita delle priorità |
| Primi sei tratti tutti molto alti o in Strength | Può essere letto come possibile autodescrizione idealizzata, non come prova certa di menzogna: può essere immagine ideale, bisogno di piacere o difesa |
| `SVI` molto alta senza sufficiente regolazione | Può scivolare verso invadenza o eccesso di coinvolgimento |
| Gap > 80 punti tra `QNR` e `EFX` | Chi si dichiara molto responsabile ma consegna poco merita verifica su evidenze concrete |
| Gap > 80 punti tra `PAR` e `QLR` | Chi è molto comunicativo ma tratta male gli altri merita attenzione nel processo di selezione |

### Segnale manager implementato

Il backend espone al solo contesto AI del manager il flag non diagnostico
`strongly_self_enhancing_profile` quando si verificano insieme tre condizioni:

1. `STI`, `MOT`, `CDF`, `EFF`, `EFX` e `QNR` sono tutti sopra `SCH`;
2. almeno cinque dei sei tratti sono Strength Point;
3. il profilo non presenta Out Point.

Il flag rende esplicita l'euristica del profilo fortemente auto-potenziante e
richiede verifica con esempi comportamentali, andamento nel tempo e condizioni
di compilazione. Non dimostra inattendibilità, patologia, assunzione di farmaci
o uso di sostanze e non deve sostenere da solo decisioni sulla persona. Il
contesto AI del candidato non riceve mai questo segnale.

### Indicatore dinamico di agency

Il contesto AI del manager riceve anche `agency_signal_v1`, che distingue:

- agency percepita: `QNR` + `MOT`;
- agency realizzativa: `EFX` + `EFF` + `STI`;
- agency sostenibile: `CDF` + `SCH`.

Il classificatore restituisce una delle categorie: agency dichiarata molto alta
da verificare, solida, fragile sotto pressione, dichiarata ma non confermata
dall'esecuzione, capacità esecutiva con agency da consolidare, emergente oppure
bassa/prevalentemente guidata dall'esterno. Non è una scala psicometrica
validata: descrive l'agency dichiarata nel test e richiede riscontro su
iniziativa, ownership negli insuccessi, trasformazione autonoma degli obiettivi
in piani e continuità nella finalizzazione. Non viene inviato all'AI candidato.

---

## 19. Corrispondenze con i Big Five

La tabella seguente mappa i 10 tratti Studio GR sui 5 fattori del modello Big Five (OCEAN).

| Tratto Studio GR | Costrutto Big Five primario | Costrutto Big Five secondario | Direzione |
|------------------|-----------------------------|-------------------------------|-----------|
| **SCH** Schematicità | Bassa Apertura (Orderliness) | Alta Coscienziosità (Deliberateness) | SCH↑ = Openness↓ + Conscientiousness↑ |
| **STI** Stile di vita | Coscienziosità (Self-discipline) | Basso Nevroticismo (pianificazione riduce ansia) | STI↑ = Conscientiousness↑ |
| **MOT** Motivazione | Basso Nevroticismo (affetto positivo) | Estroversione (entusiasmo, emozioni positive) | MOT↑ = Neuroticism↓ + Extraversion↑ |
| **CDF** Cap. di fronteggiare | Stabilità Emotiva (inverso Nevroticismo) | — | CDF↑ = Neuroticism↓ |
| **EFF** Efficienza | Estroversione (livello di attività) | Coscienziosità (diligenza) | EFF↑ = Extraversion↑ (Activity facet) |
| **EFX** Efficacia | Coscienziosità (dutifulness, achievement) | — | EFX↑ = Conscientiousness↑ |
| **QNR** Quantità responsabilità | Estroversione (assertività, dominanza) | Basso Nevroticismo (locus of control interno) | QNR↑ = Extraversion↑ (Assertiveness) |
| **QLR** Qualità responsabilità | Gradevolezza (trust, compliance) | — | QLR↑ = Agreeableness↑ |
| **SVI** Spazio vitale | Gradevolezza (warmth, altruism) | Estroversione (calore) | SVI↑ = Agreeableness↑ + Warmth↑ |
| **PAR** Partecipazione | Estroversione (socievolezza, loquacità) | — | PAR↑ = Extraversion↑ |

### Note sulle differenze rispetto al Big Five

Il modello Studio GR si distingue dal Big Five per alcune scelte teoriche rilevanti:

1. **SCH come riferimento personale**: nel Big Five, l'Apertura è un tratto tra gli altri. In questa ricostruzione Studio GR, la Schematicità aggiunge un cerchio dinamico e un delta relativo per gli altri tratti, mentre la classificazione cromatica resta ancorata alle soglie normative per gruppo.

2. **Separazione EFF/EFX**: il Big Five tratta Coscienziosità come un unico fattore. Studio GR separa la *quantità di energia lavorativa* (EFF) dalla *qualità dell'output* (EFX), riconoscendo che una persona può essere molto produttiva (EFF↑) ma poco accurata (EFX↓), o viceversa.

3. **Separazione QNR/QLR**: il modello distingue *quanta* responsabilità una persona assume (QNR) dalla *qualità relazionale* con cui la esercita (QLR). Nel Big Five, questi aspetti sono parzialmente fusi in Gradevolezza e Coscienziosità.

4. **Separazione SVI/PAR**: distingue l'*interesse profondo per le persone* (SVI) dall'*ampiezza comunicativa* (PAR), due aspetti che il Big Five raggruppa nell'Estroversione.

5. **Leadership/Maturità/Potenziale**: questi tre valori sono valutati separatamente rispetto ai 10 tratti, attraverso una valutazione clinica indipendente. Riconoscono che la leadership non è un costrutto automaticamente derivabile dalla personalità.

---

## 20. Profili esemplificativi

> **Nota.** I profili che seguono sono costruzioni archetipiche basate su pattern psicometrici ricorrenti, non diagnosi cliniche. Per i profili con possibili componenti cliniche, il questionario non è uno strumento diagnostico: i pattern descritti indicano *aree da approfondire con uno specialista*, non etichette definitive. Non vanno usati per etichettare una persona in modo rigido: non sostituiscono osservazione diretta, contesto e storia individuale.

---

### 🔴 PROFILI PROBLEMATICI

---

#### P1 — Il Profilo Auto-rappresentato

*"Dice tutto il giusto. Fa tutto il contrario."*

| Tratto | Punteggio | Zona |
|--------|-----------|------|
| SCH | 128 | 🟢 |
| STI | 62 | 🔴 |
| MOT | 168 | 🟢 |
| CDF | 55 | 🔴 |
| EFF | 118 | 🔵 |
| EFX | 48 | 🔴 |
| QNR | 172 | 🟢 |
| QLR | 42 | 🔴 |
| SVI | 88 | 🔵 |
| PAR | 162 | 🟢 |

**Il pattern.** La firma di questo profilo è il *divario sistematico* tra i tratti di presentazione e i tratti di sostanza. MOT, QNR e PAR altissimi costruiscono un'immagine di sé brillante, sicura e ambiziosa. EFX, QLR e CDF bassissimi rivelano che quella immagine non è sostenuta da consegne reali, da cura per gli altri, da stabilità interna.

**Come si manifesta operativamente.**
- È il primo a promettere, l'ultimo a consegnare.
- Racconta i propri successi in modo vivido e convincente, ma i dettagli non reggono all'ispezione.
- Scarica la responsabilità degli errori su colleghi, circostanze, mercato.
- STI basso rivela che non ha un vero progetto: si muove opportunisticamente da una situazione all'altra.
- CDF basso significa che sotto la superficie c'è fragilità: se messo alle strette, reagisce in modo sproporzionato.

**Nota diagnostica.** Questo pattern non è necessariamente "menzogna consapevole". Può trattarsi di un'immagine di sé idealizzata costruita nel tempo, di un bisogno di piacere e di approvazione, o di una difesa psicologica. La lettura deve tenere aperta questa ambiguità. Il segnale operativo rimane: il divario tra rappresentazione e sostanza, se sistematico e persistente, richiede verifica concreta prima di assegnare responsabilità.

**Segnale diagnostico chiave:** gap > 80 punti tra QNR e EFX, e tra PAR e QLR.

**Gestione.** Non fidarsi delle dichiarazioni: misurare solo le consegne concrete. Brevi cicli di feedback formale e documentato. Non assegnare incarichi di fiducia senza track record verificabile.

---

#### P2 — Il Talentuoso Prima Donna

*"È il migliore. Lo sa. E lo farai pagare a tutto il team."*

| Tratto | Punteggio | Zona |
|--------|-----------|------|
| SCH | 172 | 🟢 |
| STI | 158 | 🟢 |
| MOT | 170 | 🟢 |
| CDF | 52 | 🔴 |
| EFF | 150 | 🔵 |
| EFX | 178 | 🟢 |
| QNR | 182 | 🟢 |
| QLR | 28 | 🔴 |
| SVI | 22 | 🔴 |
| PAR | 72 | 🔴 |

**Il pattern.** Profilo con valori molto alti sui tratti di performance individuale (EFX, EFF, QNR, MOT, SCH, STI) e i minimi assoluti su tutti i tratti relazionali (QLR, SVI, PAR). EFF a 150 è ancora blu perché la sua soglia Strength è 170; EFX è invece pienamente verde. È realmente bravo — il problema non è la competenza, è che non riconosce l'esistenza degli altri come entità con valore.

**Come si manifesta operativamente.**
- Produce lavoro eccellente in modo autonomo, ma non collabora: si irrita se deve aspettare o dipendere dagli altri.
- QLR a 28 significa che critica sistematicamente i colleghi, spesso in modo diretto e umiliante.
- SVI a 22 significa che le persone intorno a lui non esistono come soggetti: sono comparse nel suo film.
- PAR basso non significa che non parli: significa che comunica solo quando gli conviene, nei termini che decide lui.
- CDF basso è il paradosso: nonostante l'arroganza, è fragile internamente. Quando arriva un feedback negativo o viene superato da qualcuno, reagisce con un crollo o con un'aggressione difensiva.
- La traiettoria tipica: entra, brilla, crea tensioni crescenti, distrugge il clima, parte per "opportunità migliori" lasciando un team demotivato.

**Segnale diagnostico chiave:** SCH + EFX + QNR tutti oltre 160, con QLR e SVI sotto 40.

**Gestione.** Assegnare incarichi altamente autonomi, con KPI individuali chiari. Evitare ruoli di coordinamento di persone. Introdurre feedback a 360° strutturati. Se il clima peggiora, considerare che il costo relazionale supera il contributo individuale.

---

#### P3 — Il Nevrotico

*"È in ansia per tutto. Anche quando va bene, trova il modo di preoccuparsi."*

| Tratto | Punteggio | Zona |
|--------|-----------|------|
| SCH | 148 | 🟢 |
| STI | 68 | 🔴 |
| MOT | 58 | 🔴 |
| CDF | 32 | 🔴 |
| EFF | 65 | 🔴 |
| EFX | 108 | 🔵 |
| QNR | 45 | 🔴 |
| QLR | 152 | 🟢 |
| SVI | 145 | 🟢 |
| PAR | 55 | 🔴 |

**Il pattern.** CDF a 32 è il cuore del profilo: una persona costantemente in tensione, con difficoltà a dormire, a non ruminare, a non dramatizzare. Gli altri tratti si organizzano intorno a questa vulnerabilità di fondo. SCH alto è un meccanismo compensatorio: l'ordine e i rituali riducono l'ansia. SVI e QLR alti rivelano che cerca stabilità nelle relazioni e nella bontà verso gli altri.

**Come si manifesta operativamente.**
- Tende a bloccarsi di fronte alle scadenze: l'ansia da prestazione (SCH alto + CDF basso) genera paralisi.
- Rimuginazione cronica: ripensa a lungo agli errori commessi, anche quelli minimi.
- MOT basso non significa pigrizia: significa che non riesce a provare soddisfazione per i propri risultati.
- QNR basso: si sente in balia degli eventi, non crede di poter cambiare le cose, tende ad attribuire i problemi a fattori esterni.
- QLR e SVI alti sono risorse genuine: è una persona benevola, poco conflittuale, capace di relazioni calde — ma queste stesse doti possono diventare dipendenza affettiva se non supportate.
- PAR basso: non esprime il disagio direttamente, lo accumula.

**Segnale diagnostico chiave:** CDF < 50 combinato con SCH alto, QNR basso e MOT basso.

**Gestione.** Struttura chiara e prevedibile (SCH è una risorsa qui). Feedback frequenti e positivi. Evitare ambienti ad alta pressione o cambiamento continuo. Se il disagio è cronico, supporto psicologico professionale è indicato.

---

#### P4 — Il Profilo con Componente Clinica Potenziale

*"I numeri si contraddicono. Qualcosa non torna."*

> **Avvertenza importante.** Questo profilo non è una diagnosi. Il questionario Studio GR non è uno strumento clinico e non può identificare patologie psichiatriche. Quello che può rilevare sono *pattern di risposta contraddittori o estremi* che segnalano l'opportunità di un approfondimento con uno specialista. I pattern descritti sono stati osservati in correlazione con certi quadri clinici, ma la stessa firma può avere origini diverse.

| Tratto | Punteggio | Zona |
|--------|-----------|------|
| SCH | 45 | 🔴 |
| STI | 38 | 🔴 |
| MOT | 128 | 🟢 |
| CDF | 22 | 🔴 |
| EFF | 165 | 🔵 |
| EFX | 88 | 🔵 |
| QNR | 172 | 🟢 |
| QLR | 35 | 🔴 |
| SVI | 68 | 🔴 |
| PAR | 158 | 🟢 |

**Il pattern.** Ciò che colpisce non è un singolo punteggio, ma l'*incoerenza strutturale* tra tratti che normalmente si correlano. EFF altissimo (165) con CDF bassissimo (22): produce a ritmi forsennati ma è emotivamente a pezzi. QNR altissimo (172) con SCH bassissimo (45): vuole controllare tutto ma non ha schemi stabili. MOT moderato-alto con STI bassissimo: ottimismo senza direzione. PAR alto con SVI e QLR bassi: molto comunicativo ma poco autentico o caldo.

**Come si manifesta operativamente.**
- Nelle fasi di alta attivazione: EFF↑, QNR↑, PAR↑, MOT↑. Molto visibile, molto impegnato, molte promesse.
- Le fasi di bassa attivazione collassano EFF, MOT, PAR. Sparisce o diventa irritabile e critico.
- Il punteggio misurato in un singolo momento può essere fuorviante: dipende da *quando* è stato somministrato il test.
- SCH e STI entrambi bassissimi indicano assenza di schemi cognitivi stabili e di direzione esistenziale.
- QNR e PAR alti in questo contesto possono rappresentare comportamenti difensivi di grandiosità.

**Segnale diagnostico chiave:** tratti normalmente correlati positivamente che risultano in direzioni opposte estreme (es. EFF > 160 + CDF < 30; QNR > 160 + SCH < 50). Questo non indica un "tipo di personalità" ma un *sistema in tensione interna*.

**Gestione.** Non è possibile gestire un quadro clinico con strumenti organizzativi. Segnalare con delicatezza la possibilità di supporto professionale. In ambito lavorativo: struttura, prevedibilità, evitare sovraccarichi improvvisi, team stabile.

---

#### P5 — Il Lamentatore Sotterraneo

*"Non dice niente in riunione. Poi manda tutto in fumo nei corridoi."*

| Tratto | Punteggio | Zona |
|--------|-----------|------|
| SCH | 112 | 🔵 |
| STI | 52 | 🔴 |
| MOT | 55 | 🔴 |
| CDF | 62 | 🔴 |
| EFF | 70 | 🔴 |
| EFX | 65 | 🔴 |
| QNR | 42 | 🔴 |
| QLR | 48 | 🔴 |
| SVI | 155 | 🟢 |
| PAR | 38 | 🔴 |

**Il pattern.** La combinazione: SVI altissimo (sa tutto di tutti, è sempre aggiornato sulle dinamiche del gruppo) + PAR bassissimo (non lo dice mai direttamente) + QNR e QLR bassi (non si sente responsabile, è critico ma non lo ammette) + MOT e CDF bassi (è fondamentalmente infelice). Il risultato è una persona che accumula risentimento, lo processa attraverso la rete informale, e mina il clima senza mai essere "l'autore" riconoscibile del danno.

**Come si manifesta operativamente.**
- In riunione tace, annuisce, o dice cose vagamente neutrali.
- Nei corridoi, alla macchinetta, nei messaggi privati: critica tutto e tutti.
- SVI alto lo rende un nodo centrale della rete informale: le sue opinioni circolano e amplificano le insoddisfazioni.
- QNR basso: non si sente capace di cambiare le cose, quindi non prova. Preferisce commentare.
- CDF basso + MOT basso: c'è una frustrazione genuina di fondo, spesso legata ad aspettative deluse.
- SCH moderato (112): ha un suo sistema di giudizio coerente — solo che lo usa per classificare "chi sbaglia" piuttosto che per costruire.

**Segnale diagnostico chiave:** SVI > 140 + PAR < 50 + QNR < 60 + MOT < 70.

**Gestione.** Portare il disagio in superficie con conversazioni one-to-one strutturate e sicure (il lamentatore spesso ha lamentele legittime che non ha mai avuto uno spazio per esprimere). Assegnare responsabilità formali per attivare QNR. Evitare di isolare ulteriormente: peggiora. Se il comportamento è intenzionalmente manipolativo e persiste, valutare un confronto diretto con le conseguenze.

---

#### P6 — Il Critico Destabilizzante

*"Vede errori ovunque. Li comunica a tutti tranne che a chi potrebbe risolverli."*

| Tratto tipico | Zona |
|---------------|------|
| SCH alta | 🟢 |
| QLR bassa | 🔴 |
| CDF bassa | 🔴 |
| QNR medio-bassa | 🔵 / 🔴 |
| SVI medio-alta | 🟢 / 🔵 |

**Il pattern.** Questo profilo si distingue dal Lamentatore (P5) per la presenza di SCH alta: il Critico Destabilizzante ha un sistema di valutazione preciso e strutturato, e lo usa attivamente — ma per giudicare, non per costruire. QLR bassa significa che non sa correggere senza ferire. CDF bassa significa che il risentimento non viene elaborato: si accumula e si riversa.

**Come si manifesta operativamente.**
- Segnala più colpe che soluzioni; riapre vecchi torti in modo sistematico.
- Corregge in modo punitivo: l'obiettivo non è migliorare il risultato, è dimostrare che l'altro ha sbagliato.
- Tiene rancore e crea sottogruppi informali o lamentele di corridoio.
- A differenza del Lamentatore, può sembrare "lucido" e "analitico": la sua critica ha una struttura coerente. Questo la rende più credibile e più pericolosa per il clima.
- La combo SCH alta + QLR bassa produce un perfezionista giudicante: chi sbaglia non viene aiutato a crescere, viene bollato.

**Differenza chiave con P5:** il Lamentatore si ritira e sussurra; il Critico Destabilizzante è diretto nella critica ma resta indiretto nelle soluzioni. Entrambi erodono il clima, ma con meccanismi diversi.

**Segnale diagnostico chiave:** SCH alta + QLR < 80 + CDF < 80. La critica strutturata senza tolleranza e senza tenuta emotiva.

**Gestione.** Spostarlo dai giudizi alle soluzioni: vincolare ogni critica a una proposta verificabile e con responsabilità assegnata. Interrompere il gossip organizzativo in modo esplicito. Il confronto diretto regge meglio che l'isolamento.

---

#### P7 — Il Disorganizzato

*"Parte da un posto, arriva da un altro, non sa spiegare come c'è arrivato."*

| Tratto tipico | Zona |
|---------------|------|
| SCH bassa | 🔴 |
| STI bassa | 🔴 |
| CDF bassa | 🔴 |
| MOT variabile | 🔵 / 🔴 |
| EFF variabile | 🔵 / 🔴 |

**Il pattern.** Questo profilo si distingue da P4 (Componente Clinica Potenziale) per l'assenza di contraddizioni eclatanti: non c'è un EFF altissimo né un QNR molto alto. Il problema non è la tensione interna tra tratti opposti, ma la **mancanza di ancoraggi stabili** su tutta la linea. SCH bassa, STI bassa, CDF bassa insieme producono una persona che non ha metodo, non ha direzione e non regge la pressione.

**Come si manifesta operativamente.**
- Cambia logica di approccio continuamente, anche sullo stesso problema.
- Perde il filo; collega male cause e conseguenze.
- Dà istruzioni incoerenti; piani che cambiano senza integrazione.
- Sotto stress la dispersione aumenta: non è che peggiora, è che la struttura che sembrava esserci si dissolve.
- Fatica a stabilizzare il lavoro: il lavoro degli altri che dipende da lui accumula errori evitabili.
- Sovraccarica i colleghi che devono ricostruire il quadro.

**Differenza chiave con P4:** P4 ha tratti estremi in direzioni opposte che rivelano un sistema in tensione; P7 ha tratti tutti bassi nell'asse strutturale (SCH, STI, CDF) senza gli exploit energetici di EFF e QNR. Il disorganizzato non è in crisi acuta: è cronicamente poco ancorato.

**Nota.** Non è una diagnosi clinica: descrive una modalità comportamentale osservabile, non un disturbo.

**Segnale diagnostico chiave:** SCH + STI + CDF tutti in zona 🔴 o al limite inferiore del 🔵.

**Gestione.** Ridurre la complessità delle responsabilità. Dare struttura esterna: checklist, scadenze brevi e frequenti, responsabilità ben delimitate. Verifiche brevi e frequenti sono più efficaci delle revisioni periodiche ampie.

---

### 🟢 PROFILI VIRTUOSI

---

#### V1 — Il Leader Generativo

*"Fa crescere le persone intorno a lui. I team migliori li ha sempre fatti lui."*

| Tratto | Punteggio | Zona |
|--------|-----------|------|
| SCH | 138 | 🟢 |
| STI | 158 | 🟢 |
| MOT | 165 | 🟢 |
| CDF | 160 | 🟢 |
| EFF | 138 | 🔵 |
| EFX | 148 | 🔵 |
| QNR | 168 | 🟢 |
| QLR | 145 | 🟢 |
| SVI | 140 | 🟢 |
| PAR | 155 | 🟢 |

**Il pattern.** I tratti di struttura, direzione, motivazione, tenuta e relazione sono in Strength, con particolare forza nel quadrilatero della leadership: QNR (assume responsabilità), PAR (la comunica), QLR (la esercita con rispetto), CDF (la sostiene nel tempo). EFF ed EFX restano blu perché per i due tratti operativi la soglia verde è 170. MOT alto garantisce la spinta; STI alto garantisce la direzione. SVI alto significa che le persone si sentono viste e curate.

**Dinamica distintiva.** Questo non è il leader che "fa tutto da solo" (EFF e EFX non sono estremi). È il leader che *moltiplica*: sa delegare perché si fida (QLR↑), sa dare direzione perché ha visione (STI↑), sa tenere il team insieme perché è stabile e interessato alle persone (CDF↑, SVI↑). La sua presenza crea cultura.

**Rischio per il team.** Se lasciato solo, può assorbire troppo peso decisionale. La sua presenza può diventare indispensabile in modo non sano per il sistema.

**Leva manageriale.** Dargli delega reale, confini chiari e persone da far crescere. Non usarlo come tappabuchi.

**Contesti ideali.** Direzione di team, ruoli P&L, general management, imprenditoria. Qualsiasi ruolo dove il risultato passa attraverso le persone.

---

#### V2 — Il Costruttore di Cultura

*"Dove arriva lui, le persone si fidano l'una dell'altra."*

| Tratto | Punteggio | Zona |
|--------|-----------|------|
| SCH | 122 | 🟢 |
| STI | 162 | 🟢 |
| MOT | 148 | 🟢 |
| CDF | 158 | 🟢 |
| EFF | 115 | 🔵 |
| EFX | 135 | 🔵 |
| QNR | 118 | 🟢 |
| QLR | 168 | 🟢 |
| SVI | 178 | 🟢 |
| PAR | 148 | 🟢 |

**Il pattern.** SVI e QLR dominanti, con CDF e STI a sostenere. Questo è il profilo del "collante umano" dell'organizzazione. Non cerca la scena (QNR moderato), non vuole comandare, ma crea le condizioni perché gli altri possano esprimersi, fidarsi e collaborare.

**Dinamica distintiva.** STI alto significa che ha una visione a lungo termine del tipo di ambiente che vuole costruire — non lavora solo per il progetto corrente, ma per il tessuto relazionale che durerà. QLR altissimo crea sicurezza psicologica: le persone sanno che non saranno giudicate per gli errori, e questo libera creatività e onestà.

**Rischio per il team.** Può essere spinto nel ruolo informale di terapeuta del gruppo, assorbendo tensioni che dovrebbero essere gestite strutturalmente.

**Leva manageriale.** Usarlo su onboarding, allineamento e sviluppo, non per coprire tutte le frizioni organizzative.

**Contesti ideali.** HR, formazione, team building, community management, chief of staff, partner in studi professionali. Essenziale in qualsiasi organizzazione che voglia trattenere i talenti.

---

#### V3 — L'Esecutore d'Eccellenza

*"Se gli dai un incarico, dimentica. Tornerà fatto meglio di come lo avevi immaginato."*

| Tratto | Punteggio | Zona |
|--------|-----------|------|
| SCH | 158 | 🟢 |
| STI | 165 | 🟢 |
| MOT | 142 | 🟢 |
| CDF | 148 | 🟢 |
| EFF | 162 | 🔵 |
| EFX | 178 | 🟢 |
| QNR | 138 | 🟢 |
| QLR | 122 | 🟢 |
| SVI | 115 | 🟢 |
| PAR | 108 | 🟢 |

**Il pattern.** EFX è in Strength; EFF a 162 è descrittivamente alto ma resta in Stress Zone, appena sotto la soglia operativa di 170. Entrambi sono sostenuti da SCH (standard elevati), STI (direzione chiara) e CDF (stabilità emotiva per reggere il ritmo). PAR e SVI più bassi segnalano che non è un grande networker né un animatore di clima, ma non è un problema: eccelle nell'*output*.

**Dinamica distintiva.** La combinazione EFX↑ + SCH↑ + CDF↑ produce il profilo del professionista su cui ci si può contare: non si ferma quando è difficile, non abbassa gli standard quando è stanco, non perde la testa quando il contesto è instabile. STI alto gli dà un orizzonte: sa perché fa le cose e questo alimenta la costanza.

**Rischio per il team.** Può saturarsi se diventa il risolutore automatico di tutto. Difficoltà a delegare.

**Leva manageriale.** Proteggerne la capacità di focus. Usarlo su nodi ad alto impatto, non come ammortizzatore universale.

**Contesti ideali.** Ruoli di alta specializzazione tecnica, project management, consulenza, chirurgia, ingegneria, avvocatura. Qualsiasi ruolo dove la qualità dell'output è non negoziabile.

---

#### V4 — L'Innovatore Fiducioso

*"Vede soluzioni dove gli altri vedono muri. E di solito ha ragione."*

| Tratto | Punteggio | Zona |
|--------|-----------|------|
| SCH | 82 | 🔵 |
| STI | 158 | 🟢 |
| MOT | 175 | 🟢 |
| CDF | 150 | 🟢 |
| EFF | 148 | 🔵 |
| EFX | 162 | 🔵 |
| QNR | 158 | 🟢 |
| QLR | 118 | 🟢 |
| SVI | 122 | 🟢 |
| PAR | 145 | 🟢 |

**Il pattern.** SCH basso (82, appena sopra la soglia critica): questo non è un punto di debolezza, è la chiave del profilo. La flessibilità cognitiva è la materia prima dell'innovazione. Combinata con MOT altissimo, EFX alto, QNR alto e CDF alto, produce una persona che genera idee nuove *e* le porta a casa *e* non si lascia bloccare dagli ostacoli.

**Dinamica distintiva.** MOT↑ + CDF↑ = ottimismo resiliente: crede nel futuro e non si sbriciola quando le cose vanno storte. STI alto garantisce che l'innovazione non sia casuale: ha una direzione, sta costruendo qualcosa. QNR alto significa che si assume la responsabilità delle proprie idee invece di aspettare che qualcun altro le realizzi.

**Rischio per il team.** SCH basso può generare frustrazione nei colleghi più strutturati. La flessibilità cognitiva può essere letta come incoerenza da chi si aspetta metodo.

**Leva manageriale.** Necessita di un partner operativo che gestisca i dettagli di implementazione. Lasciarlo libero sul "cosa", supportarlo sul "come".

**Contesti ideali.** Startup, R&D, business development, consulenza strategica, imprenditoria. Profilo raro e prezioso in organizzazioni mature che vogliono rinnovarsi.

---

#### V5 — Il Professionista Integrato

*"Non è il più brillante in nessuna cosa. È il più affidabile in tutto."*

| Tratto | Punteggio | Zona |
|--------|-----------|------|
| SCH | 128 | 🟢 |
| STI | 135 | 🟢 |
| MOT | 138 | 🟢 |
| CDF | 142 | 🟢 |
| EFF | 130 | 🔵 |
| EFX | 132 | 🔵 |
| QNR | 128 | 🟢 |
| QLR | 135 | 🟢 |
| SVI | 130 | 🟢 |
| PAR | 125 | 🟢 |

**Il pattern.** Tutti i punteggi sono sopra SCH, ma questo non li rende automaticamente verdi: EFF ed EFX restano blu perché la loro soglia Strength è 170. Nessun tratto è in Out Point e il profilo rimane equilibrato, senza estremi. La distinzione mostra perché il confronto relativo con SCH e la classificazione cromatica normativa vanno letti insieme, senza confonderli.

**Dinamica distintiva.** L'integrazione è la competenza. Questa persona può passare da un compito tecnico a una conversazione delicata con un collega in difficoltà, poi a una presentazione strategica, poi a negoziare una scadenza con un cliente — senza che nessuno di questi contesti la metta in crisi. CDF stabile, QLR e SVI calibrati, QNR presente ma non eccessivo: sa quando guidare e quando seguire.

**Il paradosso.** In fase di selezione viene spesso sottovalutato rispetto ai profili "estremi" che sembrano più brillanti. Nel lungo periodo, è quello che ancora lavora lì, ha costruito le relazioni giuste, e porta i risultati in modo silenzioso e costante.

**Rischio per il team.** Può essere dato per scontato e usato come ammortizzatore universale. La sua affidabilità può mascherare il fatto che non gli vengono assegnate sfide adeguate.

**Leva manageriale.** Dargli ownership di processi complessi e trasversali, non solo compiti di manutenzione. Esporlo a responsabilità di coordinamento.

**Contesti ideali.** Qualsiasi. In modo particolare: middle management, senior individual contributor, chief of staff, ruoli che richiedono collaborazione cross-funzionale continuativa.

---

*Documento redatto per uso interno Studio GR. Versione integrata e riallineata a `reverse_engineered_v1` — agosto 2026.*
