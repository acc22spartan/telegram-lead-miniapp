# Chaos Mini App

Static Telegram Mini App. nginx-unprivileged, port 8080.

## Deploy
1. Push to GitHub.
2. blitz.cloud → "Put an app online" → "My own code" → pick repo.
3. App name = subdomain. Build.
4. Free plan sleeps after 30 min without a visit. Pro ($3/mo) keeps it awake.

## Telegram
1. @BotFather → /newbot
2. /newapp → pick bot → title → description → photo 640x360 → URL → short name
3. /myapps → Configure Mini App → enable "Main Mini App"
4. /setmenubutton → URL + label
5. Open https://t.me/<bot>/<shortname>