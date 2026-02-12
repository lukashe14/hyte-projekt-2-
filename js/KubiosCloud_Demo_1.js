/**
 * Kubios Cloud API Demo 1
 *
 * Tämä tiedosto on muunnettu Python Jupyter Notebook -tiedostosta (KubiosCloud_Demo_1.ipynb)
 * JavaScriptiksi käyttämällä Node.js-ympäristöä.
 *
 * Tämän demon tarkoituksena on näyttää, kuinka saadaan luettua dataa KubiosCloudista ja
 * miten näytetään mittaustiedot. Koodi perustuu KubiosCloudin autentikointi-esimerkkiin
 * ja KubiosCloud dokumentaatioon.
 *
 * Tiedoston rakenne ja logiikka on säilytetty mahdollisimman samankaltaisena alkuperäiseen
 * Python-koodiin, mutta se on mukautettu JavaScriptin ja Node.js:n erityispiirteisiin.
 * 
 * Muunnos on toteutettu käyttämällä Claude Code for VS Code -laajennusta.
 * 
 * Koodin loppuun on lisätty laaja virheenkäsittely, joka auttaa tunnistamaan ja ratkaisemaan 
 * mahdollisia ongelmia. Tamä on myös toteutettu käyttämällä Claude Code for VS Code -laajennusta.
 *
 * Lähteet:
 * - Welcome to KubiosCloud's documentation!
 *   https://analysis.kubioscloud.com/v1/portal/documentation/index.html
 * - Kubioscloud example for authorization
 *   https://bitbucket.org/kubios/workspace/snippets/4X95xd/kubioscloud-example-for-authorization-code
 * - KubiosCloud API demo
 *   https://bitbucket.org/kubios/kub-kubioscloud-demo/src/master/
 *
 * Huomioitavaa:
 * - Varmista, että sinulla on Node.js asennettuna ja että olet asentanut tarvittavat npm-paketit.
 * - Käytä .env-tiedostoa ympäristömuuttujien tallentamiseen (username, password, client_id, jne.).
 * - Aja tämä tiedosto Node.js:ssä, esimerkiksi komennolla `node KubiosCloud_Demo_1.js`.
 * - Pidä huoli, että et jaa käyttäjänimeäsi, salasanaasi tai client_id:ä avoimesti verkossa.
 * - Tarkista, että projektisi .gitignore-tiedostossa on listattuna .env
 *
 * .env-tiedoston sisältö (esimerkki):
 * KUBIOS_USERNAME=xxx.xxx@xx.com
 * KUBIOS_PASSWORD=xxxxxxxxxxxxxx
 * CLIENT_ID=xxxxxxxxxxxxxxxxxxxx
 * LOGIN_URL=https://kubioscloud.auth.eu-west-1.amazoncognito.com/login
 * TOKEN_URL=https://kubioscloud.auth.eu-west-1.amazoncognito.com/oauth2/token
 * REDIRECT_URI=https://analysis.kubioscloud.com/v1/portal/login
 * USER_AGENT=Hyte-kevät-2026/1.0
 *
 * Tärkeimmät muutokset Python-koodista:
 *
 * 1. Kirjastojen tuonti:
 *    - Muutettu ES6 `import` syntaksiin
 *    - `requests` → `axios` (HTTP-pyyntöjä varten)
 *    - `uuid` → `crypto.randomUUID()` (CSRF-tokenin luontiin)
 *
 * 2. Autentikointi:
 *    - Säilytetty session-pohjainen autentikointi
 *    - axios.create() luo session-objektin, joka säilyttää cookiet
 *
 * 3. URL-parsinta:
 *    - `urllib.parse` → JavaScriptin `URL` ja `URLSearchParams`
 *
 * 4. Binääridatan käsittely:
 *    - `urllib.request.urlopen()` → `axios` + `Buffer`
 *    - `int.from_bytes()` → `Buffer.readUInt16LE()`
 *
 * 5. Visualisointi:
 *    - Python matplotlib → Konsoliin tulostus (plotly.js tai chart.js mahdollisia vaihtoehtoja)
 *
 * Asennettavat riippuvuudet (npm):
 *    npm install axios dotenv
 */

// Lue kirjastot
import axios from 'axios'
import dotenv from 'dotenv'
import { randomUUID } from 'crypto'

// Lataa ympäristömuuttujat .env-tiedostosta
dotenv.config()

// DEBUG auttaa varmistamaan, että kaikki tarvittavat tiedot on ladattu oikein
const DEBUG = true // Aseta true, jos haluat nähdä välitulokset, muuten false

// Nämä tiedot kannattaa hakea ympäristömuuttujista, jotta ne eivät päädy versionhallintaan
// Käytä esim. erillistä .env-tiedostoa ja varmista, että se on listattu .gitignoreen
const username = process.env.KUBIOS_USERNAME
const password = process.env.KUBIOS_PASSWORD
const clientId = process.env.CLIENT_ID

const loginUrl = process.env.LOGIN_URL
const tokenUrl = process.env.TOKEN_URL
const redirectUri = process.env.REDIRECT_URI

const userAgent = process.env.USER_AGENT

if (DEBUG) {
  console.log('username: ', username)
  console.log('password: ', password)
  console.log('client_id: ', clientId)
  console.log('login_url: ', loginUrl)
  console.log('token_url: ', tokenUrl)
  console.log('redirect_uri: ', redirectUri)
  console.log('user_agent: ', userAgent)
}

// Määrittele API-päätepisteet
const BASE_URL = 'https://analysis.kubioscloud.com'
const GET_USER_INFO = BASE_URL + '/v2/user/self'
const GET_RESULT = BASE_URL + '/v2/result/self'
const GET_ANALYZE = BASE_URL + '/v2/analytics/analyze'

/**
 * Pääfunktio, joka suorittaa autentikoinnin ja API-kutsut asynkronisesti
 */
async function main() {
  try {
    console.log('\n=== KUBIOSCLOUD AUTENTIKOINTI ===\n')

    // Luo axios-instanssi, joka säilyttää cookiet (toimii kuten requests.session())
    const session = axios.create({
      maxRedirects: 0, // Estä automaattiset uudelleenohjaukset
      validateStatus: (status) => status >= 200 && status < 400 // Hyväksy myös 3xx-statukset
    })

    // Luo yksilöllinen CSRF-token, joka tarvitaan kirjautumispyynnössä
    const csrf = randomUUID()

    // Luo kirjautumistiedot, jotka lähetetään POST-pyynnössä
    const loginData = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      username: username,
      password: password,
      response_type: 'token',
      access_type: 'openid',
      _csrf: csrf
    })

    if (DEBUG) {
      console.log('Login data:')
      console.log(Object.fromEntries(loginData))
    }

    // Suorita POST-pyyntö kirjautumista varten
    const loginResponse = await session.post(loginUrl, loginData.toString(), {
      headers: {
        'Cookie': `XSRF-TOKEN=${csrf}`,
        'User-Agent': userAgent,
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    })

    if (DEBUG) {
      console.log('\nStatus code:', loginResponse.status)
      console.log('Response headers:')
      for (const [key, value] of Object.entries(loginResponse.headers)) {
        console.log(`${key}: ${value}`)
      }
    }

    // Hae uudelleenohjaus-URL ja pura tokenit
    const locationUrl = loginResponse.headers.location

    if (DEBUG) {
      console.log('\nUudelleenohjaus-URL:', locationUrl)
    }

    // Jaa URL - URL:n fragment-osio sisältää tokenit
    const url = new URL(locationUrl)
    const fragment = url.hash.substring(1) // Poista #-merkki
    const parameters = new URLSearchParams(fragment)

    // Tarkista, että parametrit löytyivät
    if (!parameters.has('id_token') || !parameters.has('access_token')) {
      throw new Error('Uudelleenohjaus-URL:stä ei löytynyt todennustunnisteita. Autentikointi epäonnistui.')
    }

    if (DEBUG) {
      console.log('\nParametrit:')
      console.log(Object.fromEntries(parameters))
    }

    // Tallenna tokenit
    const tokens = {
      id_token: parameters.get('id_token'),
      access_token: parameters.get('access_token')
    }

    if (DEBUG) {
      console.log('\nTokens:')
      console.log(tokens)
    }

    // Luo otsikot, jotka tarvitaan API-pyyntöihin
    const HEADERS = {
      'Authorization': tokens.id_token,
      'User-Agent': userAgent
    }

    console.log('\n=== KÄYTTÄJÄTIEDOT ===\n')

    // Hae käyttäjätiedot
    const userResponse = await session.get(GET_USER_INFO, { headers: HEADERS })
    const userInfo = userResponse.data

    console.log('Käyttäjätiedot:')
    console.log(userInfo.user)

    console.log('\n=== MITTAUS- JA ANALYYSITULOKSET ===\n')

    // Listaa kaikki mittaukset alkaen 19.8.2020
    const measurementParams = {
      from_date: '2020-08-19T00:00:00',
      to_date: '2026-12-31T23:59:59'
    }

    const resultResponse = await session.get(GET_RESULT, {
      headers: HEADERS,
      params: measurementParams
    })
    const result = resultResponse.data

    console.log('Viimeisimmät mittaukset:')
    console.log(JSON.stringify(result, null, 2))

    // Listaa viimeisimmät päivittäiset readiness tulokset
    console.log('\n=== PÄIVITTÄISET READINESS TULOKSET ===\n')

    const dailyParams = {
      types: 'readiness',
      daily: 'yes'
    }

    const dailyResponse = await session.get(GET_RESULT, {
      headers: HEADERS,
      params: dailyParams
    })
    const dailyReadiness = dailyResponse.data

    console.log('Viimeisimmät päivittäiset readiness tulokset:')
    console.log(JSON.stringify(dailyReadiness, null, 2))

    // Listaa kaikki readiness ja stressitiedot
    console.log('\n=== READINESS JA STRESSITIEDOT ===\n')

    const readiness = []
    const created = []
    const snsIndex = []
    const pnsIndex = []

    console.log('  n  Ready    SNS    PNS   Timestamp')

    if (result.results && result.results.length > 0) {
      result.results.forEach((r, n) => {
        const cStamp = r.create_timestamp.substring(0, 16).replace('T', ' ')
        const rData = r.result.readiness
        const snsI = r.result.sns_index
        const pnsI = r.result.pns_index

        created.push(cStamp)
        readiness.push(rData)
        snsIndex.push(snsI)
        pnsIndex.push(pnsI)

        console.log(`${n.toString().padStart(3)}  ${rData.toFixed(0).padStart(5)}  ${snsI.toFixed(1).padStart(5)}  ${pnsI.toFixed(1).padStart(5)}  ${cStamp}`)
      })

      // Hae ensimmäinen mittaus listalta
      console.log('\n=== ENSIMMÄINEN MITTAUS ===\n')
      const m0 = result.results[0]
      console.log(JSON.stringify(m0, null, 2))

      // Hae viimeisin mittaus listalta
      console.log('\n=== VIIMEISIN MITTAUS ===\n')
      const rLast = result.results[result.results.length - 1]
      console.log(JSON.stringify(rLast, null, 2))

      // Hae tarkemmat mittaustiedot
      console.log('\n=== TARKEMMAT MITTAUSTIEDOT ===\n')

      // Valitse ensimmäinen mittaus ja hae sen tarkemmat tiedot
      const N = 0 // Ensimmäinen mittaus

      // Kaiva mittauksen ID, joka tarvitaan tarkempien tietojen hakemiseen
      const MEASURE_ID = result.results[N].measure_id

      // Muodosta URL, jolla voidaan hakea mittauksen tarkemmat tiedot
      const GET_RESULT_INFORMATION = BASE_URL + '/v2/measure/self/session/' + MEASURE_ID

      // Hae mittauksen tarkemmat tiedot
      const detailsResponse = await session.get(GET_RESULT_INFORMATION, { headers: HEADERS })
      const details = detailsResponse.data

      console.log('Mittauksen tarkemmat tiedot:')
      console.log(JSON.stringify(details, null, 2))

      // Lue RRI/PPI data
      console.log('\n=== RRI/PPI DATA ===\n')

      // Kaiva DATA_URL ja mitatun ajan leimasta (measured_timestamp) mittauksen tarkemmista tiedoista
      const DATA_URL = details.measure.channels[0].data_url
      const measured = details.measure.measured_timestamp

      console.log('DATA_URL:', DATA_URL)
      console.log('Measured timestamp:', measured)

      // Lue DATA_URL:sta binäärinen data, joka sisältää RR-väliin liittyviä tietoja
      const dataResponse = await axios.get(DATA_URL, { responseType: 'arraybuffer' })
      const buffer = Buffer.from(dataResponse.data)

      // Muunna binääridata RR-väleiksi ja tallenna ne listaan
      // RR-väli on tallennettu 2 tavun (16 bitin) kokonaislukuna, joka edustaa millisekunteja
      // Käytä little-endian järjestystä, koska data on tallennettu siten
      const rr = []
      for (let i = 0; i < buffer.length; i += 2) {
        if (i + 1 < buffer.length) {
          rr.push(buffer.readUInt16LE(i))
        }
      }

      console.log(`\nLuettu ${rr.length} RR-väliä`)
      console.log('Ensimmäiset 10 RR-väliä:', rr.slice(0, 10))
      console.log('Viimeiset 10 RR-väliä:', rr.slice(-10))

      // Laske syketaajuus (BPM)
      console.log('\n=== TILASTOTIEDOT ===\n')

      const bpm = rr.map(r => 60 * 1000 / r)
      const avgRR = rr.reduce((a, b) => a + b, 0) / rr.length
      const avgBPM = bpm.reduce((a, b) => a + b, 0) / bpm.length

      console.log(`Keskimääräinen RR-väli: ${avgRR.toFixed(2)} ms`)
      console.log(`Keskimääräinen syke: ${avgBPM.toFixed(2)} BPM`)
      console.log(`Minimisyke: ${Math.min(...bpm).toFixed(2)} BPM`)
      console.log(`Maksimisyke: ${Math.max(...bpm).toFixed(2)} BPM`)

      // Valmistele data analyysiin
      console.log('\n=== ANALYYSI ===\n')

      const analysisParameters = {
        type: 'RRI',
        data: rr,
        analysis: {
          type: 'readiness'
        }
      }

      console.log('Parametrit, jotka lähetetään analyysiin:')
      console.log(JSON.stringify(analysisParameters, null, 2))

      // Suorita analyysi (huom: tämä ei toimi GET-pyynnöllä, pitäisi olla POST)
      // KubiosCloud API:n mukaan /v2/analytics/analyze endpoint vaatii POST-pyynnön
      try {
        const analyzeResponse = await session.post(GET_ANALYZE, analysisParameters, { headers: HEADERS })
        console.log('\nAnalyysin vastaus:')
        console.log(JSON.stringify(analyzeResponse.data, null, 2))
      } catch (error) {
        console.log('\nHuomio: Analyysin suoritus epäonnistui.')
        console.log('Virhe:', error.response ? error.response.data : error.message)
        console.log('Tämä voi johtua siitä, että analyysiin tarvitaan eri autentikointi tai lisäparametreja.')
      }

    } else {
      console.log('Ei mittauksia saatavilla.')
    }

  } catch (error) {
    // Käsittele eri virhetyypit ja anna käyttäjälle selkeät ohjeet
    console.error('\n=== VIRHE SUORITUKSESSA ===\n')

    // 1. Tarkista puuttuvat ympäristömuuttujat
    if (!username || !password || !clientId || !loginUrl || !tokenUrl || !redirectUri || !userAgent) {
      console.error('VIRHETYYPPI: Puuttuvat ympäristömuuttujat')
      console.error('Virhe:', error.message)
      console.error('\nRatkaisu:')
      console.error('- Varmista, että .env-tiedosto on olemassa projektin juurihakemistossa')
      console.error('- Tarkista, että seuraavat muuttujat on määritelty .env-tiedostossa:')
      console.error('  KUBIOS_USERNAME, KUBIOS_PASSWORD, CLIENT_ID,')
      console.error('  LOGIN_URL, TOKEN_URL, REDIRECT_URI, USER_AGENT')
      return
    }

    // 2. Tarkista verkkovirheet (yhteysongelmat, timeout, DNS-virheet)
    if (error.code === 'ENOTFOUND') {
      console.error('VIRHETYYPPI: DNS-virhe - palvelinta ei löytynyt')
      console.error('Virhe:', error.message)
      console.error('\nRatkaisu:')
      console.error('- Tarkista internetyhteytesi')
      console.error('- Varmista, että LOGIN_URL ja muut URL:t ovat oikein .env-tiedostossa')
      console.error('- Kokeile pingata palvelinta: ping kubioscloud.auth.eu-west-1.amazoncognito.com')
      return
    }

    if (error.code === 'ECONNREFUSED') {
      console.error('VIRHETYYPPI: Yhteys evätty')
      console.error('Virhe:', error.message)
      console.error('\nRatkaisu:')
      console.error('- Palvelin ei vastaa tai se on pois käytöstä')
      console.error('- Tarkista, että käytät oikeita URL-osoitteita')
      console.error('- Kokeile myöhemmin uudelleen')
      return
    }

    if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
      console.error('VIRHETYYPPI: Aikakatkaisu')
      console.error('Virhe:', error.message)
      console.error('\nRatkaisu:')
      console.error('- Pyyntö kesti liian kauan')
      console.error('- Tarkista internetyhteytesi nopeus')
      console.error('- Kokeile myöhemmin uudelleen, kun verkko on nopeampi')
      return
    }

    if (error.code && error.code.startsWith('E')) {
      console.error('VIRHETYYPPI: Verkkovirhe')
      console.error('Virhekoodi:', error.code)
      console.error('Virhe:', error.message)
      console.error('\nRatkaisu:')
      console.error('- Tarkista internetyhteytesi')
      console.error('- Varmista, että et ole palomuurin tai proxyn takana, joka estää yhteyden')
      return
    }

    // 3. Tarkista API-virheet (autentikointi, valtuutus, virheelliset pyynnöt)
    if (error.response) {
      console.error('VIRHETYYPPI: API-virhe')
      console.error('HTTP-statuskoodi:', error.response.status)

      // Tarkenna virhettä statuskoodin perusteella
      if (error.response.status === 401) {
        console.error('Virhe: Autentikointi epäonnistui (401 Unauthorized)')
        console.error('\nRatkaisu:')
        console.error('- Tarkista käyttäjänimi ja salasana .env-tiedostossa')
        console.error('- Varmista, että käytät samaa käyttäjätunnusta kuin Kubios HRV -sovelluksessa')
        console.error('- Tarkista, että CLIENT_ID on oikein')
        console.error('- Kokeile kirjautua ensin Kubios HRV -sovellukseen varmistaaksesi, että tunnukset toimivat')
      } else if (error.response.status === 403) {
        console.error('Virhe: Pääsy evätty (403 Forbidden)')
        console.error('\nRatkaisu:')
        console.error('- Sinulla ei ole oikeuksia käyttää tätä resurssia')
        console.error('- Tarkista, että CLIENT_ID on oikein ja että sinulla on käyttöoikeudet')
        console.error('- Varmista, että tilisi on aktivoitu ja voimassa')
      } else if (error.response.status === 404) {
        console.error('Virhe: Resurssia ei löytynyt (404 Not Found)')
        console.error('\nRatkaisu:')
        console.error('- API-päätepiste voi olla vanhentunut tai virheellinen')
        console.error('- Tarkista API-dokumentaatio mahdollisten päivitysten varalta')
      } else if (error.response.status === 429) {
        console.error('Virhe: Liikaa pyyntöjä (429 Too Many Requests)')
        console.error('\nRatkaisu:')
        console.error('- Olet tehnyt liian monta pyyntöä lyhyessä ajassa')
        console.error('- Odota hetki ennen uutta yritystä')
      } else if (error.response.status >= 500) {
        console.error('Virhe: Palvelinvirhe (' + error.response.status + ')')
        console.error('\nRatkaisu:')
        console.error('- Kubios Cloud -palvelimella on ongelmia')
        console.error('- Kokeile myöhemmin uudelleen')
        console.error('- Jos ongelma jatkuu, ota yhteyttä Kubios-tukeen')
      } else {
        console.error('Virhe:', error.message)
      }

      console.error('\nAPI vastauksen sisältö:')
      console.error(JSON.stringify(error.response.data, null, 2))
      return
    }

    // 4. Tarkista autentikointi- ja token-virheet
    if (error.message.includes('todennustunnisteita') || error.message.includes('Autentikointi epäonnistui')) {
      console.error('VIRHETYYPPI: Autentikoinnin token-virhe')
      console.error('Virhe:', error.message)
      console.error('\nRatkaisu:')
      console.error('- Kirjautuminen onnistui, mutta tokeneita ei saatu')
      console.error('- Tarkista, että käyttäjätunnus ja salasana ovat oikein')
      console.error('- Tarkista, että CLIENT_ID on oikein')
      console.error('- Kokeile kirjautua ensin Kubios HRV -sovellukseen')
      return
    }

    // 5. Tarkista URL-parsintavirheet
    if (error instanceof TypeError && error.message.includes('URL')) {
      console.error('VIRHETYYPPI: URL-parsintavirhe')
      console.error('Virhe:', error.message)
      console.error('\nRatkaisu:')
      console.error('- Uudelleenohjaus-URL on virheellinen')
      console.error('- Tarkista, että REDIRECT_URI on oikein .env-tiedostossa')
      console.error('- Varmista, että LOGIN_URL palauttaa oikean muotoisen uudelleenohjauksen')
      return
    }

    // 6. Tarkista JSON-parsintavirheet
    if (error instanceof SyntaxError && error.message.includes('JSON')) {
      console.error('VIRHETYYPPI: JSON-parsintavirhe')
      console.error('Virhe:', error.message)
      console.error('\nRatkaisu:')
      console.error('- API palautti virheellisen JSON-muotoisen vastauksen')
      console.error('- Tämä voi johtua palvelinvirheestä')
      console.error('- Kokeile myöhemmin uudelleen')
      return
    }

    // 7. Tarkista tietorakenne- ja tyyppivirheet
    if (error instanceof TypeError) {
      console.error('VIRHETYYPPI: Tietorakennevirhe')
      console.error('Virhe:', error.message)
      console.error('\nRatkaisu:')
      console.error('- API-vastaus ei sisältänyt odotettuja tietoja')
      console.error('- Tarkista, että sinulla on mittauksia KubiosCloudissa')
      console.error('- API-rakenne voi olla muuttunut - tarkista dokumentaatio')
      return
    }

    // 8. Tarkista muut mahdolliset virheet
    if (error instanceof RangeError) {
      console.error('VIRHETYYPPI: Arvoalueen ylitys')
      console.error('Virhe:', error.message)
      console.error('\nRatkaisu:')
      console.error('- Jokin arvo on liian suuri tai pieni')
      console.error('- Tämä voi johtua virheellisestä binääridatasta')
      return
    }

    // 9. Yleinen virheenkäsittely muille virheille
    console.error('VIRHETYYPPI: Tuntematon virhe')
    console.error('Virhe:', error.message)
    console.error('\nVirheen tyyppi:', error.constructor.name)
    if (error.stack) {
      console.error('\nStack trace:')
      console.error(error.stack)
    }
    console.error('\nRatkaisu:')
    console.error('- Tarkista kaikki ympäristömuuttujat')
    console.error('- Varmista, että npm-paketit on asennettu: npm install')
    console.error('- Kokeile ajaa koodi uudelleen')
    console.error('- Jos ongelma jatkuu, tarkista virheviesti ja stack trace')
  }
}

// Suorita pääfunktio
main()
