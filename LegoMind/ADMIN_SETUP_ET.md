# LegoMind Admin – seadistamine

Admin-paneel kasutab Supabase'i autentimist, PostgreSQL-andmebaasi ja Storage'i. See ei salvesta paroole veebilehe koodi ega kasuta brauseripõhist „salajast” parooli.

## 1. Loo Supabase projekt

1. Ava https://supabase.com/ ja loo uus projekt.
2. Vali tugev andmebaasi parool ning hoia seda turvaliselt.
3. Ava **Project Settings → API** (või API Keys) ja kopeeri Project URL ning anon/publishable key.
4. Ava **SQL Editor → New query**, kleebi faili `supabase/schema.sql` kogu sisu ja vajuta Run.

## 2. Lisa ühendus avalikule veebilehele

Ava `js/cms-config.js` ja täida `url` ning `anonKey` oma Supabase projekti väärtustega. Kasuta ainult anon/publishable võtit. **Ära kunagi pane `service_role` või secret key'd brauserisse ega GitHubi.**

## 3. Loo administraatorite kasutajad

1. Supabase Dashboard → **Authentication → Users → Add user**.
2. Loo iga tiimiliikme jaoks eraldi konto. Kasuta tugevat parooli ja ära jaga kontosid.
3. Kopeeri kasutaja UUID (Authentication → Users tabelist).
4. SQL Editoris lisa see kasutaja administraatoriks:

```sql
insert into public.cms_admins (user_id)
values ('KASUTAJA-UUID');
```

Korda iga inimese puhul. Administraatori õigust ei saa kasutaja ise endale anda; `cms_admins` tabelil pole kliendipoolset lisamise/muutmise poliitikat.

## 4. Ava admin-paneel

Hosti kogu projekti kaust veebiserveris ja ava `https://SINUDOMEEN/admin/`. Kohalikuks testimiseks kasuta VS Code Live Serverit ja ava `http://127.0.0.1:5500/admin/`.

Esimesel avamisel sisesta admin-paneeli seadistuskaardile sama Supabase Project URL ja anon/publishable key. See salvestatakse selle brauseri localStorage'i. Seejärel logi sisse loodud administraatori kontoga.

Esimene administraatori sisselogimine impordib olemasoleva `data.js` sisu andmebaasi üks kord. Pärast seda haldab veebileht neid andmeid Supabase'ist. Uudiste, tiimi, võistluste, auhindade ja särkide kirjeid saab lisada, muuta, avaldada ja kustutada. Pildid saab üles laadida admin-paneelist.

## 5. Turvalisus

- Lülita Supabase Authentication → Settings alt **Allow new users to sign up** välja, kui kõik kontod on loodud.
- Soovituslikult lülita sisse e-posti kinnitus ja MFA, kui tiimi kontode seadistus seda toetab.
- Ära jaga anon/publishable võtme asemel kunagi service-role võtit.
- RLS-poliitikad lubavad avalikkusele ainult `published = true` sisu lugemise. Kirjeid saavad muuta ainult `cms_admins` tabelisse lisatud kasutajad.
- Eemaldamiseks kustuta administraatori rida `public.cms_admins` tabelist. See ei kustuta tema autentimiskontot.

## Sisu vorming

Admin-paneel kuvab kirje JSON-vormis, et säilitada algse LegoMind veebilehe kolme keele andmestruktuur. „Lisa uus” täidab iga kollektsiooni jaoks näidise. Pildifaili üleslaadimisel lisatakse avalik pildi-URL automaatselt kirje JSON-i. Muudatused jõuavad avalikule lehele pärast salvestamist ja lehe uuesti laadimist.


## FLL Unearthed ja uute menüülehtede haldamine

Kui Supabase CMS oli enne seda uuendust juba kasutusel, ava Supabase Dashboard → SQL Editor ja käivita üks kord kogu fail `supabase/migration-dynamic-pages.sql`. See lisab andmebaasi `pages` kollektsiooni. Seejärel laadi Cloudflare Pagesi üles kogu uuendatud `LegoMind` kaust.

Admini vasakusse menüüsse ilmub **Lehed / FLL**. Seal on FLL Unearthed leht, mille menüünime, pealkirja, sissejuhatust, Kaevur-Karli ja Tartu Turbo kaarte saab visuaalselt muuta. Uue menüülehe lisamiseks vali **Lehed / FLL → Lisa uus**, muuda URL-i tunnus (`slug`), menüü nimi, pealkiri ja tekst ning salvesta kirje avaldatuna. Uus leht lisatakse avaliku veebilehe menüüsse automaatselt. Lisa lehele täiendavaid sisublokke nupuga **Lisa sektsioon**. URL-i tunnuses kasuta ainult väiketähti, numbreid ja sidekriipse.


## Visuaalne lehtede redaktor ja mobiilieelvaade

Admin → **Lehed / FLL** → vali leht (või **Lisa uus**). Vasakul on plokkidega redaktor, paremal **otseeelvaade päris veebilehe koodiga**.

- **Keel (ET / EN / RU):** tekstiväljad muutuvad valitud keele järgi ja eelvaade vahetub kaasa. Tühjaks jäetud tõlge kasutab eestikeelset teksti.
- **Lehe seaded ja päis:** menüü nimi, URL-i tunnus, pealkirjapilt, ülarida, pealkiri ja sissejuhatus. Pealkirja värvilise osa jaoks vali tekst ja vajuta **✦ Värvi valitud tekst** (kirjutab `[[tekst]]`).
- **Kaardid ja sektsioonid:** lisa, kustuta, tee koopia ning liiguta ↑ ↓ nuppudega. Igal plokil saab pilti otse üles laadida.
- **Eelvaade:** vali **Mobiil / Tahvel / Arvuti**. Nupp **☰ Menüü** avab mobiilimenüü eelvaates. Eelvaade näitab ka salvestamata muudatusi; avalikule lehele jõuab sisu alles pärast **Salvesta muudatused**.
- Kitsal ekraanil (telefonis) vaheta **Muuda / Eelvaade** sakkide vahel.
- JSON-i käsitsi muutmine on endiselt saadaval jaotises „Edasijõudnutele“.

Supabase projekti vahetamise juhend: `MIGRATE_SUPABASE.md`.
