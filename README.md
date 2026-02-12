# README

Tässä projektikansiossa on esitetty sekä Pythonilla että JavaScriptillä koodatut esimerkit, kuinka käytetään Kubios API:a. 

- JavaScript -esimerkit löytyvät kansiosta [./js](./js) 
- Python -esimerkit löytyvät kansiosta [./python](./python)

Molemmat esimerkit vaativat, että projektikansiosta löytyy `.env` -tiedosto, missä on tallennettu esimerkeissä tarvittava sensitiivinen tieto. Alla on esimerkki `.env` -tiedoston sisällöstä:

```bash
KUBIOS_USERNAME = user_name_here
KUBIOS_PASSWORD = pass_word_here
CLIENT_ID = client_id_here

LOGIN_URL = https://kubioscloud.auth.eu-west-1.amazoncognito.com/login
TOKEN_URL = https://kubioscloud.auth.eu-west-1.amazoncognito.com/oauth2/token
REDIRECT_URI = https://analysis.kubioscloud.com/v1/portal/login

USER_AGENT = Hyte-kevät-2026
```

### Lisätietoa

- [Kubioscloud example for authorization](https://bitbucket.org/kubios/workspace/snippets/4X95xd/kubioscloud-example-for-authorization-code)
- [Kubios Cloud API reference](https://analysis.kubioscloud.com/v1/portal/documentation/apis.html#kubioscloud-api-reference)

## Asetukset
1. Luo `.env`-tiedosto projektin juureen
2. Lisää sinne omat KubiosCloud-tunnuksesi:
KUBIOS_CLIENT_ID=your_client_id
KUBIOS_CLIENT_SECRET=your_client_secret