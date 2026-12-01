# CV + Rehber

🌐 **Canlı site:** [mkerem-cv.onrender.com](https://mkerem-cv.onrender.com) · [Sayfanın İngilizce hâli](https://mkerem-cv.onrender.com/?lang=en)

Tek sayfalık, iki dilli (TR/EN) bir CV sitesi ve CV hakkında soru yanıtlayan küçük bir yapay zekâ rehberi.
**Sıfır npm bağımlılığı**, tek Node süreci, Render'ın ücretsiz planı için hazır.

- Sayfa ve rehber **aynı içerik dosyasından** beslenir: `lib/cv.js`
- Türkçe ve İngilizce sürüm: `/?lang=en`
- API anahtarı **yalnızca sunucuda** durur, tarayıcıya asla gitmez
- Anahtar yoksa rehber **SSS moduna** düşer; site yine de çalışır
- Sağlayıcı bağımsız: Gemini, Groq, OpenRouter veya OpenAI (OpenAI uyumlu uç nokta)

```
Tarayıcı ──GET /──────────► Node (server.js) ──► lib/render.js ──► lib/cv.js
         ──POST /api/chat─►               ──► LLM (SSE akışı)
         ──GET /healthz───►               ──► { status, chat, uptime, commit }
```

## Hızlı başlangıç

```bash
cd cv-site
npm start          # http://localhost:3000
npm run dev        # dosya değişince yeniden başlar
```

Kurulum adımı yok: `npm install` çalıştırmak gerekmiyor (bağımlılık yok).

### Anahtarı ekle

1. [Google AI Studio](https://aistudio.google.com/apikey) üzerinden ücretsiz bir key al.
2. `keys.txt` içindeki satıra yapıştır:

   ```
   GEMINI_API_KEY=AIza...
   ```

3. Sunucuyu yeniden başlat. `http://localhost:3000/healthz` çıktısında `"chat": "llm"` görürsün.

`keys.txt` `.gitignore` içinde. Alternatif olarak `.env.example` dosyasını `.env` yapıp
ortam değişkenleriyle de çalışabilirsin — kod ikisini de okur (önce ortam değişkeni).

## İki dil

Sayfa `lang` sorgu parametresiyle gelir: `/?lang=tr` (varsayılan) ve `/?lang=en`.
Dil düğmesi sol şeritte; mobilde üst çubukta. Çeviriler de `lib/cv.js` içinde, aynı
veri yapısının `tr` ve `en` anahtarları altında durur.

Rehber, ziyaretçi hangi dilde yazarsa o dilde yanıt verir. SSS modu da iki dilli
soru etiketlerini ayrı ayrı içerir.

## Sağlayıcı değiştirme

Kod OpenAI uyumlu `chat/completions` uç noktası kullanır; geçiş üç değişkenle olur:

| Sağlayıcı | `LLM_BASE_URL` | Örnek `LLM_MODEL` |
| --- | --- | --- |
| Gemini (varsayılan) | `https://generativelanguage.googleapis.com/v1beta/openai/` | `gemini-3.5-flash-lite` |
| Groq | `https://api.groq.com/openai/v1` | `llama-3.3-70b-versatile` |
| OpenRouter | `https://openrouter.ai/api/v1` | `google/gemini-3.5-flash` |

Model adları sağlayıcıya göre değişir; güncel listeyi sağlayıcının dokümanından doğrula.
Anahtar `LLM_API_KEY` ya da sağlayıcıya özel adla (`GEMINI_API_KEY`, `GROQ_API_KEY`) verilebilir.

## Kendi CV'ne uyarla

Tek dosya: **`lib/cv.js`**. İçindeki `tr` ve `en` bloklarını doldur, sonra `draft: false` yap
(sayfanın sağ üstündeki "Taslak" etiketi kaybolur). `name`, `initials`, `email` ve `links`
iki dilde ortaktır; diğer alanlar dile göre ayrılır.

| Alan | Nerede görünür |
| --- | --- |
| `title`, `summary` | Hero ve sayfa başlığı |
| `location`, `availability` | Üst bilgi satırı |
| `experience`, `education` | Deneyim / eğitim bölümleri |
| `projects`, `skills`, `languages` | İlgili bölümler |
| `chat.greeting`, `chat.suggestions` | Rehberin açılışı ve öneri çipleri |
| `chat.faq` | Anahtar yokken kullanılan SSS cevapları |

Rehberin sistem prompt'u bu dosyadan otomatik üretilir; ikinci bir kopya yok.
E-posta alanı boşsa sitedeki tüm iletişim bağlantıları GitHub'a yönlenir.

## Render'a deploy (Render API key gerekmez)

1. Projeyi GitHub'a push et (`gh repo create` ya da tarayıcıdan).
2. Render Dashboard → **New → Blueprint** → repoyu seç.
3. Render `render.yaml`'ı okur; `GEMINI_API_KEY` sorulduğunda yapıştır (boş bırakırsan SSS modu).
4. Deploy bitince site `https://mkerem-cv.onrender.com` adresinde açılır.

Manuel kurulum tercih edersen: **Runtime** Node, **Build** boş/`npm install`,
**Start** `npm start`, **Health check** `/healthz`.

> Ücretsiz plan 15 dakika trafik olmazsa uyur; sonraki ilk istek ~30-60 sn sürebilir.
> Rehberi canlıya almak için key'i **Render → Environment** sekmesine gir, `keys.txt`'i commit etme.

## Ortam değişkenleri

| Değişken | Zorunlu | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `PORT` | Hayır | `3000` | Render otomatik verir |
| `LLM_API_KEY` / `GEMINI_API_KEY` | Hayır | — | Yoksa SSS modu |
| `LLM_BASE_URL` | Hayır | Gemini OpenAI uyumlu uç | Sağlayıcı adresi |
| `LLM_MODEL` | Hayır | `gemini-3.5-flash-lite` | Model adı |

## Sohbet uç noktası

`POST /api/chat`

```json
{
  "question": "Neler yapıyor?",
  "lang": "tr",
  "history": [{ "role": "user", "content": "…" }, { "role": "assistant", "content": "…" }]
}
```

`lang` `tr` veya `en` olabilir; SSS modunda cevabın dilini belirler.
Yanıt `text/plain` olarak **parça parça** akar (streaming). Hatalar JSON döner:
`400` geçersiz istek, `413` gövde çok büyük, `429` hız sınırı, `502` sağlayıcı hatası.

Sınırlar: soru 400 karakter, geçmiş 6 mesaj, IP başına 5 dakikada 12 istek,
günlük toplam 150 istek. Sayaçlar bellekte tutulur; çok örnekli bir kurulumda Redis gerekir.

## Güvenlik notları

- Anahtar yalnızca sunucu sürecinde; istemciye giden hiçbir yerde yok.
- Hata mesajlarında sağlayıcı yanıtı istemciye sızdırılmaz, sadece loga yazılır.
- CSP, `nosniff`, `frame-ancestors 'none'` ve izin politikası başlıkları açık.
- CV metni her sohbet isteğinde sağlayıcıya gider; veri politikası sana uygun sağlayıcıyı seç.
- `keys.txt`, `.env` ve `node_modules` git dışında. Sızma şüphesinde anahtarı sağlayıcıdan iptal et.

## Dosya yapısı

```
cv-site/
├── server.js            # HTTP sunucusu, rotalar, hız sınırı
├── lib/
│   ├── cv.js            # ← içerik: TR + EN, tek kaynak
│   ├── render.js        # HTML şablonu ve arayüz metinleri
│   ├── chat.js          # prompt, sağlayıcı çağrısı, SSS motoru
│   └── limits.js        # karakter ve istek sınırları
├── public/
│   ├── styles.css       # tema, koyu mod
│   ├── app.js           # sohbet paneli, sayaç, dil
│   └── favicon.svg
├── scripts/mock-llm.js  # yerel test için sahte sağlayıcı
├── render.yaml
├── keys.txt             # git dışı
└── .env.example
```

## Yerel test

```bash
# Sahte sağlayıcı + gerçek akış yolu
node scripts/mock-llm.js &
LLM_BASE_URL=http://127.0.0.1:4999/v1 LLM_API_KEY=test PORT=4174 node server.js

curl -N -X POST http://127.0.0.1:4174/api/chat \
  -H 'content-type: application/json' \
  -d '{"question":"Merhaba","lang":"tr"}'
```

## Bilinen sınırlar

- Sohbet geçmişi yalnızca sekmede tutulur, kaydedilmez.
- Hız sınırı bellek içi ve örnek başına.
- Ücretsiz Render servisi uykuya geçer (yukarıya bak).
