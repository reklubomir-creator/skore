# Counter 0.3.1

Mobilní počítadlo skóre pro stolní hry, 1–12 hráčů, +1 klepnutím na kartu, rychlé úpravy po okraji, vlastní přírůstek nebo nastavení skóre, zpět a vynulování. Losování využívá více souběžných touch pointerů; 3 sekundy po poslední změně sestavy rovnoměrně vybere prst pomocí crypto.getRandomValues. Po zvednutí zůstane vítěz označený. Ukládání pouze na aktuálním zařízení; žádný backend.

Test: `node test.cjs`; mobilní ověření vícedotyku vyžaduje fyzické zařízení.

0.2.0: režim celé obrazovky pro bodování a dotykový los, adaptivní rozložení celých karet se stránkováním místo oříznutí. Informace o hodnotě maxTouchPoints z prohlížeče (neomezujeme skutečný počet zachycených dotyků pod vlastní limit 12). Manifest pro přidání na plochu iOS.

0.3.0: vývoj skóre aktuální partie jako krokový graf, pořadí a časová historie změn (starší záznamy bez času jsou označeny pouze číslem změny). Uložená jména se vybírají hromadně, lze je samostatně odstranit a přežijí novou partii.

0.3.1: volitelné nezhasínání obrazovky (Screen Wake Lock API) při celoobrazovkovém skóre. Uvolnění při skrytí/ukončení, znovupřipojení při návratu, stavová ikona; nastavení je lokální a nezávislé na partii. Test: `node wake.test.cjs`.
