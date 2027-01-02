# Counter 0.4.8

Mobilní počítadlo skóre pro stolní hry, 1–12 hráčů, −1 vlevo a +1 vpravo na kartě, rychlé úpravy dole, vlastní přírůstek nebo nastavení skóre, zpět a vynulování. Losování využívá více souběžných touch pointerů; 3 sekundy po poslední změně sestavy rovnoměrně vybere prst pomocí crypto.getRandomValues. Po zvednutí zůstane vítěz označený. Hráči a partie se ukládají pouze na aktuálním zařízení. Volitelná anonymní statistika používání má izolovaný backend.

Test: `node test.cjs`; mobilní ověření vícedotyku vyžaduje fyzické zařízení.

0.2.0: režim celé obrazovky pro bodování a dotykový los, adaptivní rozložení celých karet se stránkováním místo oříznutí. Informace o hodnotě maxTouchPoints z prohlížeče (neomezujeme skutečný počet zachycených dotyků pod vlastní limit 12). Manifest pro přidání na plochu iOS.

0.3.0: vývoj skóre aktuální partie jako krokový graf, pořadí a časová historie změn (starší záznamy bez času jsou označeny pouze číslem změny). Uložená jména se vybírají hromadně, lze je samostatně odstranit a přežijí novou partii.

0.3.1: volitelné nezhasínání obrazovky (Screen Wake Lock API) při celoobrazovkovém skóre. Uvolnění při skrytí/ukončení, znovupřipojení při návratu, stavová ikona; nastavení je lokální a nezávislé na partii. Test: `node wake.test.cjs`.

0.3.2: na šířku využívá celou bezpečnou plochu displeje. Řady se vyrovnají podle počtu hráčů, například 5 = 3+2, 6 = 3+3, 7 = 4+3 a 8 = 4+4; každá řada má plnou šířku bez prázdných polí. Při nedostatku výšky zůstávají celé karty na stránkách.

Kola: začínají od 1, po zapsání skóre každému hráči se automaticky posunou. Opakované úpravy téhož hráče po uzavření kola se stále počítají k původnímu kolu, dokud nezačne bodovat jiný hráč. ± umožňují ruční posun; vlastní skóre 0 umožňuje zaznamenat hráče bez změny bodů. Kolo je uloženo lokálně, zobrazeno i v režimu celé obrazovky.
0.3.3: na šířku má celoobrazovkové skóre úzký svislý ovládací pruh vpravo (ukončení, kolo, nezhasínání, krok zpět a případně stránkování). Karty získávají plnou výšku displeje; bez názvu a popisku Klepni +1. Na výšku zůstává lišta nahoře.

0.3.4: na vyšším displeji v režimu na šířku se boční okraje zmenší (38 % původní bezpečné zóny, nejméně 10 px). První karta každého řádku zachovává bezpečný vnitřní odstup názvu a tlačítek. Při stránkování je pravá lišta v plné bezpečné zóně. Dolní odstup pro gesto systému zůstává.

0.3.5: tlačítko Hráči otevírá správu sestavy. Jednotlivé hráče lze odebrat křížkem, při smazání rozehraného skóre se vyžaduje potvrzení. Odebrat všechny ponechá skutečně prázdnou sestavu, resetuje kolo a uchová historii jmen pro hromadný výběr. Prázdný stav zůstane uložen i po obnovení.

0.3.6: při jednom hráči se kolo posouvá výhradně ručně, opakované změny bodů jej nemění. Klepnutím na číslo kola lze přímo nastavit správné číslo. Dialog přidávání hráčů zůstane po každém úspěšném přidání otevřený až do tlačítka Hotovo.

0.3.7: číslo kola v pravé svislé liště je na vlastním řádku pod nápisem Kolo. Bez zkrácení, až do 9999; klepnutím na něj lze číslo nadále nastavit.

0.3.8: celoobrazovkové karty sahají až k okraji displeje na výšku i na šířku. Bezpečné odstupy ovládání jsou uvnitř karet, ne jako prázdný vnější pruh. Přidat další uloží hráče a otevře další jméno; Přidat a uložit přidá aktuální výběr a uzavře dialog.

0.3.9: záložka Losování má kratší název.

0.3.10: záložka má název Rozlosování.

0.3.11: klepnutí vlevo odečte 1 bod, vpravo přičte 1 bod. Podržení otevře vlastní skóre bez změny bodů. Rychlé volby +5, +10, +20 / −5, −10, −20. V menu hráče lze vybrat barvu z palety nebo vlastní odstín; barva se uloží lokálně a používá se v grafu i historii.

0.3.12: výrazná ikona čtyř šipek pro celoobrazovkový režim, ovládací lišta na výšku dole a na šířku skóre vpravo. Uvítací návod jednou v prohlížeči, kdykoliv dostupný z nastavení. Bezplatná Cloudflare Web Analytics na vlastní doméně měří návštěvy a zobrazení, nikoli hráče nebo skóre; respektuje DNT/GPC a volbu vypnutí měření.

0.3.13: vlastní vektorová ikona dvou skórovacích karet, stejná v aplikaci, faviconě, náhledu sdílení a na ploše (PNG 180/192/512 a SVG).

0.3.14: v nastavení volba vzhledu podle systému, světlý nebo tmavý, uložená v prohlížeči. Barvy skórovacích karet zůstávají nezměněné. Návod je kdykoli dostupný v nastavení.

0.3.15: na výšku kotví režim celé obrazovky k okrajům viewportu; na iOS chrání horní jména dodatečným odstupem od průsvitného stavového pruhu a u webové aplikace na ploše využívá velký viewport s bezpečným dolním odstupem ovládání. Na šířku zůstává lišta vpravo.

0.3.16: horní odstup z 0.3.15 beze změny. Dolní lišta je uvnitř dynamického, skutečně viditelného viewportu (nikoli 100lvh), s rezervou pro gesto; při nativním spodním pruhu se zkrátí pouze přebytečný vnitřní odstup.

0.3.17: verze viditelná pod logem, v nastavení i nenápadně v celoobrazovkové liště na výšku. Číslo čte přímo načtený skript aplikace.

0.3.18: dobrovolná anonymní statistika po výslovném zaškrtnutí v návodu (nastavení), respektuje DNT/GPC a vypnutí návštěvnosti. Počítá otevření, aktivní otevření, viditelný a odhad aktivního času (do 120 sekund od skórování či losu), změny skóre bez hodnot, dokončené losy a partie s prvním záznamem. Žádné jméno, skóre, historie, cookie ani identifikátor; pouze agregované počty. Cloudflare Worker a Analytics Engine zdarma. Testy: node usage.test.cjs a node --test worker/analytics.test.mjs.

Měření využití: soukromá datová sada Analytics Engine `counter_usage`, schéma `blob1='v1'`, `double1` měřená otevření, `double2` aktivní otevření, `double3` sekundy viditelnosti, `double4` odhad aktivních sekund, `double5` změny skóre, `double6` dokončené losy, `double7` rozehrané hry. Pro součty v SQL použít `SUM(doubleN * _sample_interval)`. Technický test před publikováním v 23:32 UTC dne 29.12.2026 je oddělen časovým filtrem; pro běžné reporty počítat od nasazení webu. Výsledky reprezentují jen dobrovolně měřená otevření, nikoliv unikátní hráče či přesný počet dokončených partií.

0.4.0: stabilní vydání stávající funkční verze, beze změny dat, nastavení a statistik.

0.4.1: ikona grafu ve spodní (na šířku pravé) liště umožňuje otevřít vývoj skóre, pořadí a historii bez ukončení celé obrazovky. Tlačítko Zpět na skóre vrátí stejnou partii a stránku hráčů, nezhasínání zůstává zapnuté.

0.4.2: dialog vlastního skóre má okamžité akce Přičíst, Odečíst a Nastavit na. Přičtení a odečtení používají velikost čísla, nastavení respektuje znaménko. Křížek zavírá bez změny, neplatný vstup ponechá dialog otevřený.

Na tabletu a PC se podle velikosti karet zvětšují nápisy ±1 a rychlé bodovací volby ±5/10/20 i jejich ovládací plochy; telefonní rozložení se nemění.

0.4.3: vlastní skóre přijímá celá i desetinná čísla (čárka nebo tečka, maximálně šest desetinných míst). Zápis a součty jsou přesné, graf a historie zobrazují desetinnou čárku. Vstup používá desetinnou klávesnici, tlačítko změny znaménka odstraněno.

0.4.4: nenápadné srdíčko v běžné horní liště odkazuje na dobrovolnou podporu provozu aplikace. Otevře společnou stránku lubarek.cz v nové kartě, žádné platební údaje ani data z partie se v Counteru neposílají; celoobrazovkový režim zůstává beze změny.

0.4.5: v celoobrazovkovém skóre na výšku je pod názvem místo verze tlačítko Nové počítání, na šířku ve volném místě pravé lišty samostatná ikona obnovy. Obě otevřou potvrzovací dialog pro stávající hráče, případně volbu nové sestavy z uložených jmen; nedojde k vynulování bez potvrzení. Verze zůstává pod logem a v nastavení.

0.4.6: dobrovolná podpora provozu se otevře přímo v aplikaci v dialogu nad rozehranou hrou. QR platba a údaje ke kopírování se načtou z centrálního souboru lubarek.cz až po klepnutí, bez odeslání údajů o partii. Původní odkaz zůstává jako záloha při vypnutém JavaScriptu nebo při chybě načtení.

Nová sestava v 0.4.6: opakované přidávání nových hráčů tlačítkem Přidat nebo klávesou Enter, kombinace s uloženými jmény, počet vybraných, odebrání výběru a limit 12. Rozehraná hra i historie jmen zůstanou beze změny až do potvrzení nové hry.

0.4.7: Pojmenované oblíbené sestavy hráčů včetně barev lze uložit, vybrat, upravit nebo smazat v dialogu Nová sestava. Ukládají se pouze v místním prohlížeči bez registrace; výběr a změny hráčů neovlivní aktuální partii před zahájením nové hry. Sestavy neobsahují skóre ani historii.

0.4.8: Na hlavní obrazovce i v portrétním celoobrazovkovém skóre se zobrazuje název vybrané sestavy. Vlastní název hry zůstává zachován, sestava se přidá k počtu hráčů. Stávající jednoznačně odpovídající uložená sestava se rozpozná automaticky.
