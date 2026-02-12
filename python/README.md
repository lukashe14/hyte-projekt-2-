# README

## Kubios Cloud Jupyter Notebook -esimerkit

### Toimivat

- [kubioscloud_example_for.auth.py](./kubioscloud_example_for_auth.py) - Kubioksen bitbucket kansiosta kopioitu esimerkki, josta on poistettu loggaustiedot sekä lisätty `.env` -tiedoston käyttö sensitiivisen datan tallentamiseen.
- [KubiosCloud_Demo_1.ipynb](./KubiosCloud_Demo_1.ipynb) - esittelee, kuinka saada tietoja KubiosCloudista ja näyttää mittaustiedot. Vaatii Kubios HRV -sovelluksen käyttäjätunnuksen ja salasanan sekä Client ID:n. Sensitiivinen data tulee tallentaa päähakemistoon `.env` -tiedostoon.
- [KubiosCloud_Demo_2.ipynb](./KubiosCloud_Demo_2.ipynb) - toinen demo. Lukee KubiosCloudista kaikki analyysi- ja mittausdatat ja tallentaa ne projektin alikansioon `../json`. Samalla tavalla kuin ensimmäinen demo, vaatii Kubios
HRV sovelluksen käyttäjätunnuksen ja salasanan sekä client_id:n.
- [KubiosCloud_Demo_3.ipynb](./KubiosCloud_Demo_3.ipynb) - Kolmas demo. Jatkaa siitä mihin edellinen demo jää. Luetaan `../json` kansiosta tallennettuja tuloksia ja lasketaan niistä tilastollisia lukuja ja näytetään sykedata
kuvaajana.
- [KubiosCloud_Demo_4.ipynb](./KubiosCloud_Demo_4.ipynb) - Tässä neljännessä esimerkissä esitellään, miten voidaan kutsua KubiosCloudin analyysitoimintoja aiemmin tallennetulla mittaudatalla.

### Siivoamattomat

- [KubiosCloud Demo 2 - Javascript-versio.ipynb](./Kubios_Cloud_demo_2__Javascript_version_.ipynb) - Bing Copilotia käytettiin Python-koodin automaattiseen kääntämiseen Javascriptiksi. JS-versiota ei ole vahvistettu.

## Polar-laitteiden esimerkit

- [List_devices.ipynb](./List_devices.ipynb) - tarkistaa, mitkä Bluetooth-laitteet voidaan löytää (toimii Windows-kannettavassa). Huomaa, että tarvitset laitteen MAC-osoitteen seuraavia Notebookeja varten (aja ensin List_devices selvittääksesi laitteen MAC-osoitteen).
- [Polar_H10_ACC_stream.ipynb](./Polar_H10_ACC-stream.ipynb) - lukee ja striimaa Polar H10 -kiihtyvyysanturin dataa
- [Polar_H10_ECG-stream.ipynb](./Polar_H10_ECG-stream.ipynb) - lukee ja striimaa Polar H10 -EKG-dataa
- [Polar_H10_ECG_and_ACC-stream.ipynb](./Polar_H10_ECG_and_ACC-stream.ipynb) - lukee ja striimaa Polar H10 -EKG- ja kiihtyvyysanturin dataa samanaikaisesti
- [Polar_Verity_Sense_PPI_stream.ipynb](./Polar_Verity_Sense_PPI_stream.ipynb) - lukee ja striimaa Polar Verity Sense -PPI-dataa

## Muut

- [Real-time graphics.ipynb](./Real-time_graphics.ipynb) - Näyttää, kuinka esittää reaaliaikaisia grafiikoita Jupyter Notebooksissa
- [Reading_Kubios_Cloud.ipynb](./Reading_Kubios_Cloud.ipynb) - vanhempi versio Kubios Cloud Demosta. Viitteeksi.


