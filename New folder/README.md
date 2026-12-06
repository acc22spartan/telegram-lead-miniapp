# Telegram Mini App — lead logger

صفحه‌ای که بازدید را با پروفایل تلگرام به ربات ادمین می‌فرستد.

## دیپلوی روی blitz.cloud
1. ساب‌دامین بگیر (مثل myapp.blitz.cloud)
2. مخزن گیت‌هاب را وصل کن، Dockerfile ریشه‌ی پروژه است، پورت 8080
3. در Environment Variables این‌ها را ست کن:
   - BOT_TOKEN
   - ADMIN_CHAT_ID
4. دیپلوی کن و منتظر HTTPS بمان

## ربات
1. با @BotFather ربات بساز، /start بزن در ربات
2. /newapp → ربات را انتخاب کن → آدرس https://myapp.blitz.cloud
3. آیدی چت خودت: به ربات /start بده، بعد https://myapp.blitz.cloud/api/chatid را باز کن

## تست
لینک t.me/YourBot/appname را از داخل تلگرام باز کن.