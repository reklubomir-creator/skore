# Counter / Skóre

Static web app for board-game scores and finger-based random selection. The GitHub Pages production source is the root of main. Use no paid services or backend unless the owner explicitly requests one. Data (players, current game, remembered names and preferences) are stored locally on the browser and must never be embedded in the repository. Preserve Czech UI, touch layout, responsive whole cards, focus mode, score chart, saved-name picker and screen wake lock.

Test every update with node --check app.js && node test.cjs && node wake.test.cjs. Use relative asset URLs to work on project Pages and custom domain. Update version in README for meaningful changes and verify deployment. Keep existing custom DNS and CNAME intact after setup.

Dobrovolná podpora používá lokální support-dialog.js pro dialog a centrální veřejný soubor https://lubarek.cz/support-data.json načítaný výhradně po kliknutí. Zachovej odkaz https://lubarek.cz/podpora.html?app=score jako zálohu. Nevkládej platební údaje do aplikace ani nepřidávej analytické události.

Nová sestava je do potvrzení pouze lokální návrh: výběr uložených i opakované přidávání nových jmen, limit 12, bez změny aktuální hry nebo uložených jmen při zrušení.

Uložené pojmenované sestavy (max. 50) uchovávají výhradně jména a barvy lokálně; načtení je návrh nové partie a explicitní uložení/úprava/smazání sestavy nesmí změnit aktuální hru.
