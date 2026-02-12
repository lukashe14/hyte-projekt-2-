<!-- Include Iconify script -->
<script src="https://code.iconify.design/2/2.0.3/iconify.min.js"></script>

# Arkkitehtuuri

Oheiset arkkitehtuurikaaviot on tehty [Markdown Preview Mermaid](https://marketplace.visualstudio.com/items?itemName=bierner.markdown-mermaid) - lisäosalla.

## Lohko- tai vuokaavio
Lohkokaavio (Block diagram) tai vuokaavio (Flowchart) esittää sovelluksen eri komponentit ja niiden väliset yhteydet. Vuokaaviot koostuvat solmuista (geometriset muodot) ja reunoista (nuolet tai viivat). Mermaid-koodi määrittelee, kuinka solmut ja reunat tehdään ja tukee erilaisia nuolityyppejä, monisuuntaisia nuolia ja linkityksiä alikaavioihin.
### `block-beta`
Tässä esimerkissä on käytetty [`block-beta`-tunnistetta](https://mermaid.js.org/syntax/block.html), jossa on kuvattuna verkkosovelluksen eri kerrokset. Idea tähän kaavioon on saatu artikkelista: [Architecture of Web Applications](https://pwskills.com/blog/architecture-of-web-applications/).

```mermaid
block-beta
  block
    columns 1
    ui["Käyttöliittymä"]
    esitys["Esityskerros"]
    logiikka["Sovelluslogiikka"]
    palvelin["Web-palvelin"]
    db[("Tietokanta")]
  end
  style ui fill:#bbf
```

### `graph`

Seuraavat esimerkit on tehty [`graph`-tunnisteella](https://mermaid.js.org/syntax/examples.html#basic-flowchart). 

Tässä esimerkissä on kuvattu laatikoin ja nuolin, miten sovelluksen eri komponentit vuorovaikuttavat keskenään. Lisäksi kaavio on konfiguroitu näyttämään käsinpiirretyltä.

```mermaid
---
config:
  look: handDrawn
  theme: neutral
---
graph TD

    Client <--> Web-palvelin
    Web-palvelin <--> Sovelluspalvelin
    Sovelluspalvelin <--> Tietokanta
    Sovelluspalvelin <--> UlkoinenAPI
```
Seuraavassa esimerkissä on alikaavioita ja niiden välisiä kytkentöjä. Tämä on yleinen tapa tehdä kaavioita. Sen avulla voidaan kuvata eri tyyppisiä kaavioita. Sen syntaksi on joustavampi kuin esim. `flowchart`-tunnisteella tehdyt kaaviot ja sen avulla voi luoda monimutkaisia suhteita kaavioihin.

```mermaid
graph TD
  subgraph Palvelukerros
    Palvelu1[Palvelu 1]
    Palvelu2[Palvelu 2]
    Palvelu3[Palvelu 3]
  end

  subgraph Turvakerros
    Tunnistus[Tunnistuspalvelu]
    Tunnistus -->|Vahvistaa| Palvelu1
    Tunnistus -->|Vahvistaa| Palvelu2
    Tunnistus -->|Vahvistaa| Palvelu3
  end

  subgraph Infrastruktuurikerros
    Tietokanta[Tietokanta]
    Tallennus[Tallennus]
    Verkko[Verkko]
    Palvelu1 <-->|Lukee/Kirjoittaa| Tietokanta
    Palvelu2 -->|Tallentaa| Tallennus
    Palvelu3 <-->|Kommunikoi| Verkko
  end
  style Palvelu1 fill:#bbf
```

### `flowchart`

Tässä esimerkissä on käytetty [`flowchart`-tunnistetta](https://mermaid.js.org/syntax/flowchart.html). Yhteyksiin on kuvattu sanallisesti millaista dataa komponenttien välillä liikkuu.

```mermaid
flowchart TD
  Selain -->|HTTP-pyynnöt| Taustapalvelin
  Taustapalvelin -->|Tietokantakyselyt| Tietokanta
  Taustapalvelin -->|API-kutsut| AWS-palvelut
  AWS-palvelut -->|Vastaukset| Taustapalvelin
  Tietokanta -->|Data| Taustapalvelin
  Taustapalvelin -->|HTTP-vastaukset| Selain
```

## Tapahtumakaavio (Sequence Diagram) esimerkkejä

Syntaksi: [sequenceDiagram](https://mermaid.js.org/syntax/sequenceDiagram.html)

Tapahtumakaavio kuvaa, miten eri komponentit kommunikoivat keskenään tietyssä prosessissa.

Oheisessa esimerkkitapahtumakaaviossa on kuvattu käyttäjän, selaimen, verkkopalvelimen, sovelluspalvelimen ja tietokannan väliset tapahtumat ja mitä tietoa välittyy eri komponenttien/toimijoiden välillä.

```mermaid
sequenceDiagram
  participant Käyttäjä
  participant Selain
  participant Verkkopalvelin
  participant Sovelluspalvelin
  participant Tietokanta

  Käyttäjä->>Selain: Syötä tunnistetiedot
  Selain->>Verkkopalvelin: Lähetä tunnistetiedot
  Verkkopalvelin->>Sovelluspalvelin: Välitä tunnistetiedot
  Sovelluspalvelin->>Tietokanta: Vahvista tunnistetiedot
  Tietokanta-->>Sovelluspalvelin: Vahvistuksen tulos
  Sovelluspalvelin-->>Verkkopalvelin: Vahvistuksen tulos
  Verkkopalvelin-->>Selain: Vahvistuksen tulos
  Selain-->>Käyttäjä: Näytä tulos
```


Tässä toisessa esimerkissä on kuvattu tyypilliset tapahtumat, jotka liittyvä AWS palvelun autentikointiin.

```mermaid
sequenceDiagram
  participant User
  participant Client
  participant AWS_Cognito as AWS Cognito
  participant Kubios_API as Kubios API

  User->>Client: Enters credentials
  Client->>AWS_Cognito: Sends credentials (username, password)
  AWS_Cognito-->>Client: Returns authorization code
  Client->>AWS_Cognito: Requests token with authorization code
  AWS_Cognito-->>Client: Returns access token
  Client->>Kubios_API: Requests resource with access token
  Kubios_API-->>Client: Returns requested resource
  Client-->>User: Displays resource
```

## Arkkitehtuuri (Architecture)

Syntaksi: [architecture-beta](https://mermaid.js.org/syntax/architecture.html)  
Lisäikonit: [iconify.design](https://iconify.design/), [icon-sets](https://icon-sets.iconify.design/)
Miten se toimii: [How does it work?](https://iconify.design/docs/icon-components/#process)

Arkkitehtuurikaavioita käytetään näyttämään palveluiden ja resurssien väliset suhteet, joita yleisesti löytyy pilvi- tai CI/CD-järjestelmissä. Arkkitehtuurikaaviossa palvelut (solmut) yhdistetään reunoilla. Liittyvät palvelut voidaan sijoittaa ryhmiin, jotta niiden järjestely tulee selkeämmäksi.

Arkkitehtuurikaavioissa on mahdollista käyttää erilaisia ikoneita. Lisäikonit on mahdollista ottaa käyttöön asentamalla `@iconify` paketti, esim.:
```bash
npm install @iconify/iconify@1
```
ja lisäämällä Markdown-dokumenttiin oheinen skripti:
```
<!-- Include Iconify script -->
<script src="https://code.iconify.design/2/2.0.3/iconify.min.js"></script>
```
Käytettävissä olevat ikonisarjat iconify.design -sivustolta. Arkkitehtuurikaavion kehitys on beta-vaiheessa, joten esim. ikonien lisäämisen toimintaa ei ole taattu, vaan niiden toiminta pitää selvittää kokeilemalla ja etsimällä verkosta lisätietoa. Esim seuraavassa issuessa on käsitelty aihetta: [Using iconify offline #31](https://github.com/iconify/iconify/issues/31)

Ainakin seuraavat ikonit toimivat:
- cloud (Cloud)
- database (Database)
- disk (Disk)
- server (Server)
- [mdi (Material Design Icons)](https://icon-sets.iconify.design/mdi/?keyword=mdi)
- [logos (Logos)](https://icon-sets.iconify.design/logos/?keyword=logos)

<!-- Include Iconify script -->
<script src="https://code.iconify.design/2/2.0.3/iconify.min.js"></script>

```mermaid
architecture-beta
    service user(logos:user-testing-icon)[Kayttaja]

    group app(mdi:home)[App]
  
    service ui(mdi:application)[UI] in app
    service login(logos:aws-glacier)[Kirjaudu] in app
    service profile(mdi:face-woman-profile)[Profiili] in app

    group api(cloud)[Azure]

    service apihandler(logos:c)[API kasittelija] in api
    service db(database)[Tietokanta] in api
    service disk1(disk)[Varasto] in api
    service disk2(disk)[Varasto] in api
    service server(server)[Palvelin] in api

    user:R -- L:ui
    ui:B -- T:login
    login:B -- T:profile
    ui:R -- L:apihandler
    apihandler:R -- L:db    
    db:R -- L:server
    disk1:T -- B:server
    disk2:T -- B:db
```

## Monimutkaisempi esimerkki

Oheinen monimutkaisempi arkkitehtuuriesimerkki on poimittu verkosta. Huomaa, että ikonit eivät toimi kunnolla.



```mermaid
---
config:
  theme: base
  themeVariables:
    darkMode: false
    archEdgeColor: "#232F3E"
    archEdgeArrowColor: "#232F3E"
    archGroupBorderColor: "#7D8998"
---
architecture-beta
  service user(logos:user-testing-icon)[User]
  group awscloud(logos:aws-cloudtrail)[AWS Cloud]
  group region(aws:region)[Region] in awscloud

  group s3bucket(aws:simple-storage-service)[Amazon S3 bucket] in region

    service video(aws:multimedia)[video] in s3bucket
    service audio(aws:tape-storage)[audio] in s3bucket
    service transcript(aws:documents)[transcript] in s3bucket
    
    user:R -[1 upload]-> L:video
    video:R --> L:audio
    audio:R --> L:transcript

  service handler(aws:lambda-lambda-function)[ObjectCreated event handler] in region
  service mediaconvert(aws:elemental-mediaconvert)[AWS Elemental MediaConvert] in region
  service transcribe(aws:transcribe)[Amazon Transcribe] in region

  handler:T <-[2]- B:video
  mediaconvert:T -[3]-> B:audio
  transcribe:T -[4]-> B:transcript

  group workflow(aws:step-functions-workflow)[AWS Step Functions workflow] in region

    service extractaudio(aws:lambda-lambda-function)[extract audio] in workflow
    service transcribeaudio(aws:lambda-lambda-function)[transcribe audio] in workflow

    extractaudio:R --> L:transcribeaudio
    extractaudio{group}:L <-[Start Execution]- B:handler
    extractaudio:T --> B:mediaconvert
    transcribeaudio:T --> B:transcribe
```