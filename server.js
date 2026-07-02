import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function buildPrompt(brief = {}, design = {}) {
  const chapters = Number(brief.chapters || 8);
  return `Anda adalah ghostwriter profesional, editor buku nonfiksi populer, dan copywriter produk digital.

Tulis sebuah e-book lengkap dalam bahasa Indonesia dengan format Markdown yang siap dimasukkan ke editor AutoEbook Studio.

BRIEF:
- Brand: ${brief.brand || 'AutoEbook Studio'}
- Topik: ${brief.topic || 'Produk Digital E-book'}
- Target pembaca: ${brief.target || 'pemula'}
- Masalah utama pembaca: ${brief.problem || 'bingung mulai'}
- Hasil yang dijanjikan: ${brief.promise || 'mampu memahami dan menerapkan isi buku'}
- Gaya bahasa: ${brief.tone || 'simple dan mudah dipahami'}
- Tujuan e-book: ${brief.goal || 'produk digital siap jual'}
- Jumlah bab: ${chapters}
- Harga jual / positioning: ${brief.price || '-'}
- Bonus / lampiran: ${brief.bonus || '-'}
- Preferensi desain: ${JSON.stringify(design)}

ATURAN KUALITAS:
1. Buat e-book yang layak dibaca konsumen akhir, bukan panduan teknis tentang cara menggunakan generator.
2. Jangan menulis kalimat template yang berulang di setiap bab.
3. Setiap bab harus punya fungsi berbeda, contoh berbeda, dan transisi natural.
4. Gunakan paragraf matang, narasi enak dibaca, contoh praktis, dan sudut pandang pembaca.
5. Output harus berupa Markdown lengkap: judul, subtitle, kata pengantar, daftar isi, ${chapters} bab, bonus/lampiran, penutup, CTA.
6. Boleh memakai blok AutoEbook berikut bila relevan: [[QUOTE]], [[TIPBOX]], [[SUMMARY]], [[WORKSHEET]], [[CTA]], [[IMAGE]], [[TWOCOL]].
7. Jangan jelaskan bahwa Anda adalah AI. Jangan memberi catatan proses. Langsung hasil e-book.

FORMAT OUTPUT:
# Judul Buku
**Subtitle**

## Kata Pengantar
...

## Daftar Isi
...

## Bab 1: ...
...

Lanjutkan sampai bab ${chapters}, lalu bonus/lampiran dan penutup.`;
}

function extractOutputText(data) {
  if (!data) return '';
  if (typeof data.output_text === 'string') return data.output_text;
  if (Array.isArray(data.output)) {
    return data.output.map(item => {
      if (!item) return '';
      if (typeof item.content === 'string') return item.content;
      if (Array.isArray(item.content)) {
        return item.content.map(c => c?.text || c?.content || '').join('');
      }
      return '';
    }).join('\n').trim();
  }
  if (typeof data.text === 'string') return data.text;
  return '';
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, app: 'AutoEbook Studio Online HP', model: OPENAI_MODEL, has_api_key: Boolean(OPENAI_API_KEY) });
});

app.post('/api/generate-ebook', async (req, res) => {
  try {
    if (!OPENAI_API_KEY) {
      return res.status(500).json({ error: 'OPENAI_API_KEY belum diatur di Environment Variable server.' });
    }

    const { brief, design } = req.body || {};
    const prompt = buildPrompt(brief, design);

    const openaiRes = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        input: prompt
      })
    });

    const data = await openaiRes.json().catch(() => ({}));
    if (!openaiRes.ok) {
      return res.status(openaiRes.status).json({
        error: data?.error?.message || 'OpenAI API error',
        detail: data?.error || data
      });
    }

    const bookMarkdown = extractOutputText(data);
    if (!bookMarkdown) {
      return res.status(502).json({ error: 'Respons OpenAI kosong atau tidak bisa dibaca.', raw: data });
    }

    res.json({ ok: true, model: OPENAI_MODEL, bookMarkdown });
  } catch (error) {
    console.error('Generate error:', error);
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`AutoEbook Studio Online HP aktif di http://localhost:${PORT}`);
});
