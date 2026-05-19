# 📱 Instagram Content Agent — Instrukcja wdrożenia

## Co to jest
Aplikacja webowa z agentem AI do tworzenia treści na Instagram.
Klientki wchodzą przez jeden link, każda ma swój osobny profil marki w przeglądarce.
Dostęp chroniony hasłem — wysyłasz je po zakupie w Shopify.

---

## 🚀 Wdrożenie na Vercel (10 minut)

### Krok 1 — Przygotuj pliki
Upewnij się że masz folder `ig-agent` z wszystkimi plikami z tego projektu.

### Krok 2 — Wrzuć na GitHub
```bash
cd ig-agent
git init
git add .
git commit -m "first commit"
# Stwórz nowe repozytorium na github.com i dodaj remote:
git remote add origin https://github.com/TWOJ_NICK/ig-agent.git
git push -u origin main
```

### Krok 3 — Deploy na Vercel
1. Wejdź na **vercel.com** → zaloguj się przez GitHub
2. Kliknij **"Add New Project"**
3. Wybierz repozytorium `ig-agent`
4. W sekcji **"Environment Variables"** dodaj:
   - `ANTHROPIC_API_KEY` = Twój klucz z console.anthropic.com
   - `ACCESS_PASSWORD` = np. `klientka2024` (to wyślesz klientkom)
5. Kliknij **Deploy**
6. Po 2 minutach dostaniesz link np. `ig-agent-xyz.vercel.app`

### Krok 4 — Własna domena (opcjonalnie)
W Vercel → Settings → Domains → dodaj np. `agent.twojastrona.pl`
W DNS u rejestratora dodaj CNAME wskazujący na `cname.vercel-dns.com`

---

## 🛒 Integracja z Shopify

### Opcja A — Ręczna (najprostsza)
W Shopify → Orders → po każdym zakupie wyślij email z hasłem.
Możesz to zautomatyzować przez Shopify Flow lub Klaviyo.

### Opcja B — Automatyczna przez Shopify Automation
1. W Shopify admin → **Marketing → Automations → Create automation**
2. Trigger: **Order paid** (dla produktu "Content Agent")
3. Action: **Send email** z treścią:
   ```
   Dziękuję za zakup! 🎉
   
   Twój link dostępu: https://agent.twojastrona.pl
   Hasło: [TWOJE_HASLO]
   
   Wejdź, wypełnij profil marki i zacznij tworzyć treści!
   ```

### Opcja C — Przez Klaviyo (jeśli masz)
Dodaj flow post-purchase z automatycznym mailem z linkiem i hasłem.

---

## 💰 Jak wycenić

**Jednorazowy dostęp:** 97–197 zł
- Klientka płaci raz, dostęp bezterminowy
- Twój koszt: ~0,10–0,30 zł za sesję (API Anthropic)
- Marża: bardzo wysoka

**Wskazówka:** Zmień hasło co kwartał dla nowych kohort.
Stare klientki dostaną nowe hasło w newsletterze = powód do kontaktu.

---

## 🔧 Zmiana hasła
W Vercel → Project → Settings → Environment Variables → zmień `ACCESS_PASSWORD`.
Stare sesje wygasną automatycznie przy następnej wizycie klientki.

---

## 📊 Koszty miesięczne
- Vercel: **0 zł** (plan free wystarczy do ~100 użytkowników/dzień)
- Anthropic API: ~**20–50 zł/mies** przy 50 aktywnych użytkownikach
- Domena: ~**50 zł/rok** (opcjonalna)

---

## ❓ Pytania
W razie problemów z wdrożeniem — skontaktuj się z @social.viola na Instagramie.
