/**
 * Kubios Cloud API Demo 4
 *
 * Tämä tiedosto on muunnettu Python-koodista JavaScriptiksi käyttämällä Node.js-ympäristöä.
 * Se esittelee, kuinka hakea data access token ja suorittaa analyysipyyntöjä Kubios Cloud API:lle.
 * Muunnettu koodi on tarkoitettu käytettäväksi Node.js:ssä, ja se hyödyntää moderneja
 * JavaScript-ominaisuuksia, kuten async/await ja ES6-syntaksia.
 *
 * Tiedoston rakenne ja logiikka on säilytetty mahdollisimman samankaltaisena alkuperäiseen Python-koodiin,
 * mutta se on mukautettu JavaScriptin ja Node.js:n erityispiirteisiin, kuten asynkroniseen ohjelmointiin ja
 * HTTP-kirjastoihin.
 *
 * Muunnos on toteutettu käyttämällä Claude Code for VS Code -laajennusta, joka on suunniteltu auttamaan
 * koodin muuntamisessa eri ohjelmointikielien välillä.
 * 
 * Huomoitavaa:
 * - Varmista, että sinulla on Node.js asennettuna ja että olet asentanut tarvittavat npm-paketit (axios, dotenv).
 * - Käytä .env-tiedostoa ympäristömuuttujien tallentamiseen, kuten client_id, api_key, client_secret, login_url, 
 *   token_url, redirect_uri, analyze_url ja user_agent.
 * - Aja tämä tiedosto Node.js:ssä, esimerkiksi komennolla `node KubiosCloud_Demo_4.js`.
 * - Koodissa oletetaan, että se suoritetaan projektin juurihakemistosta, jossa on data-kansio ja .env-tiedosto.
 *
 * Tärkeimmät muutokset Python-koodista:
 *
 * 1. Kirjastojen tuonti:
 *    - Muutettu ES6 `import` syntaksiin
 *    - `requests` → `axios` (HTTP-pyyntöjä varten)
 *    - `json.load()` → `readFile()` + `JSON.parse()`
 *
 * 2. Ympäristömuuttujat:
 *    - `os.getenv()` → `process.env`
 *
 * 3. Merkkijonojen muotoilu:
 *    - Pythonin `.format()` → JavaScriptin template literaalit `${muuttuja}`
 *
 * 4. HTTP-pyynnöt:
 *    - `requests.post()` → `axios.post()`
 *    - `response.json()` → `response.data` (axios parsii JSON:n automaattisesti)
 *    - `response.status_code` → `response.status`
 *    - Basic auth käsitellään `auth: { username, password }` objektilla
 *
 * 5. Asynkroninen koodi:
 *    - Kaikki koodi kääritty `async function main()` funktioon,
 *      koska JavaScriptissä HTTP- ja tiedosto-operaatiot ovat asynkronisia
 *
 * 6. Virheenkäsittely:
 *    - Lisätty kattava `try/catch` lohko virheiden käsittelyyn
 *
 * 7. Tiedoston luku:
 *    - Käytetty modernia `fs/promises` kirjastoa asynkroniseen tiedostonlukuun
 *
 * Asennettavat riippuvuudet (npm):
 *    npm install axios dotenv
 */

// Lue kirjastot
import axios from 'axios'
import dotenv from 'dotenv'
import { readFile } from 'fs/promises'

// Lataa ympäristömuuttujat .env-tiedostosta
dotenv.config()

// DEBUG auttaa varmistamaan, että kaikki tarvittavat tiedot on ladattu oikein
const DEBUG = true // Aseta true, jos haluat nähdä välitulokset, muuten false

// Nämä tiedot kannattaa hakea ympäristömuuttujista, jotta ne eivät päädy versionhallintaan
// Käytä esim. erillistä .env-tiedostoa ja varmista, että se on listattu .gitignoreen
const CLIENT_ID = process.env.CLIENT_ID_2
const API_KEY = process.env.API_KEY
const CLIENT_SECRET = process.env.CLIENT_SECRET

const LOGIN_URL = process.env.LOGIN_URL
const TOKEN_URL = process.env.TOKEN_URL
const REDIRECT_URI = process.env.REDIRECT_URI
const ANALYZE_URL = process.env.ANALYZE_URL

const USER_AGENT = process.env.USER_AGENT

if (DEBUG) {
  console.log('client_id:     ', CLIENT_ID)
  console.log('api_key:       ', API_KEY)
  console.log('client_secret: ', CLIENT_SECRET)
  console.log('login_url:     ', LOGIN_URL)
  console.log('token_url:     ', TOKEN_URL)
  console.log('redirect_uri:  ', REDIRECT_URI)
  console.log('analyze_url:   ', ANALYZE_URL)
  console.log('user_agent:    ', USER_AGENT)
}

// Pääfunktio, joka suorittaa API-kutsut asynkronisesti
async function main() {
  try {
    // Luo data access token -pyyntöä varten
    // OAuth2 token endpoint vaatii form-encoded datan (application/x-www-form-urlencoded)
    // URLSearchParams luo automaattisesti oikean muodon
    const tokenData = new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: 'client_credentials'
    })

    // Hae access token käyttäen client credentials -autentikointia
    // Basic Auth lähetetään base64-koodattuna Authorization-headerissa
    const tokenResponse = await axios.post(TOKEN_URL, tokenData, {
      auth: {
        username: CLIENT_ID,
        password: CLIENT_SECRET
      }
    })

    const ACCESS_TOKEN = tokenResponse.data.access_token
    if (DEBUG) {
      console.log('Access token: ', ACCESS_TOKEN)
    }

    // Esimerkki analyysipyynnöstä, jossa syötetään 10 RRI-arvoa
    // Analyysityyyppi on "readiness"
    const readinessData = {
      type: 'RRI',
      data: [1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1001],
      analysis: { type: 'readiness', history: [] }
    }

    // Luo headerit API-kutsulle
    const headers = {
      Authorization: `Bearer ${ACCESS_TOKEN}`,
      'X-Api-Key': API_KEY
    }

    // Suorita readiness-analyysi
    const readinessResponse = await axios.post(ANALYZE_URL, readinessData, { headers })

    console.log('Response status code: ', readinessResponse.status)
    const readinessAnalysisResults = readinessResponse.data
    console.log('Response content: ', readinessAnalysisResults)

    // Lue syötettävä data erikseen tiedostosta
    // Tiedoston tulee olla JSON-muodossa ja noudattaa API:n vaatimuksia
    // Esimerkki syötettävästä datasta löytyy data-kansiosta nimellä timevarying_input_example.json
    // Analyysityyppi on "timevarying", joka mahdollistaa syötteenä olevan datan analysoinnin ajan funktiona
    const fileContent = await readFile('./data/timevarying_input_example.json', 'utf-8')
    const timevaryingData = JSON.parse(fileContent)

    if (DEBUG) {
      console.log('Data:', timevaryingData)
    }

    // Suorita timevarying-analyysi
    const timevaryingResponse = await axios.post(ANALYZE_URL, timevaryingData, { headers })

    console.log('Response status code: ', timevaryingResponse.status)
    const timeAnalysisResults = timevaryingResponse.data
    console.log('Response content: ', timeAnalysisResults)

  } catch (error) {
    // Käsittele virheet (esim. verkkovirheet, autentikoinnin epäonnistuminen, tiedoston lukuvirhe)
    console.error('Virhe suorituksessa:', error.message)
    if (error.response) {
      // API palautti virhevastauksen
      console.error('API virhekoodi:', error.response.status)
      console.error('API virheviesti:', error.response.data)
    }
  }
}

// Suorita pääfunktio
main()
