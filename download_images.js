// Временный скрипт: докачивает недостающие фото с Wikimedia Commons.
// Запускается повторно — пропускает уже скачанные файлы.
const fs = require('fs');
const path = require('path');

const QUERIES = {
    3: 'caffe latte',
    4: 'flat white coffee',
    6: 'green tea',
    7: 'mulled wine',
    9: 'lemonade drink',
    10: 'berry smoothie',
    11: 'cheeseburger',
    12: 'pizza margherita',
    13: 'pepperoni pizza',
    14: 'french fries',
    15: 'chicken nuggets',
    16: 'philadelphia roll',
    17: 'chicken wok noodles',
    18: 'caesar salad',
    19: 'burrito',
    20: 'mozzarella sticks',
    25: 'olivier salad',
    30: 'vinaigrette salad',
    31: 'cheesecake',
    32: 'napoleon cake',
    33: 'ice cream cone',
    34: 'donuts',
    35: 'croissant',
    36: 'шоколадное пирожное',
    37: 'panna cotta',
    38: 'syrniki',
    39: 'tiramisu',
    40: 'fruit platter'
};

const BAD = /painting|helicopter|aircraft|airplane|portrait|sculpture|museum|monument|cartoon|drawing|logo|map|graph|chart|ceremony|army|military|christmas dinner|cathedral|matcha|green tea|ter borch|gerard|serbian|christmas meal|church|building|statue|flag|stamp|coin|bottle of|advertisement|poster|drone|plane/i;

const OUT = path.join(__dirname, 'img');
fs.mkdirSync(OUT, { recursive: true });
const UA = 'FoodCourtSchoolProject/1.0 (educational demo)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchT(url, ms = 30000) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    try {
        return await fetch(url, { headers: { 'User-Agent': UA }, signal: ctrl.signal });
    } finally {
        clearTimeout(t);
    }
}

async function getGoodThumb(q) {
    let lastErr = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            const api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search'
                + '&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url&iiurlwidth=480'
                + '&gsrsearch=' + encodeURIComponent(q);
            const res = await fetchT(api);
            if (res.status === 429) { await sleep(8000); continue; }
            if (!res.ok) throw new Error('API ' + res.status);
            const j = await res.json();
            const pages = j.query && j.query.pages ? Object.values(j.query.pages) : [];
            const good = pages.find((p) => {
                const t = (p.title || '').toLowerCase();
                return !BAD.test(t) && !/\.(svg|gif)$/i.test(t);
            });
            if (!good) throw new Error('нет подходящего результата');
            const info = good.imageinfo && good.imageinfo[0];
            if (!info || !info.thumburl) throw new Error('нет thumburl');
            return { url: info.thumburl.split('?')[0], title: good.title };
        } catch (e) {
            lastErr = e;
            await sleep(4000);
        }
    }
    throw lastErr;
}

async function download(url, file) {
    let lastErr = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            const res = await fetchT(url);
            if (res.status === 429 || res.status === 403) { await sleep(10000); continue; }
            if (!res.ok) throw new Error('download ' + res.status);
            const buf = Buffer.from(await res.arrayBuffer());
            const magic = buf.slice(0, 3).toString('hex');
            if (magic !== 'ffd8ff' && magic !== '89504e') throw new Error('не похоже на картинку');
            fs.writeFileSync(file, buf);
            return true;
        } catch (e) {
            lastErr = e;
            await sleep(4000);
        }
    }
    throw lastErr;
}

(async () => {
    let failStreak = 0;
    for (const [id, q] of Object.entries(QUERIES)) {
        const file = path.join(OUT, id + '.jpg');
        if (fs.existsSync(file) && fs.statSync(file).size > 2000) {
            console.log(String(id).padStart(2) + '  уже есть — пропуск');
            continue;
        }
        try {
            const { url, title } = await getGoodThumb(q);
            await download(url, file);
            console.log(String(id).padStart(2) + '  OK — ' + title.slice(0, 55));
            failStreak = 0;
        } catch (e) {
            console.log(String(id).padStart(2) + '  FAIL — ' + e.message);
            failStreak++;
            if (failStreak >= 3) {
                console.log('⚠️ Троттлинг или сетевые проблемы — остановка. Запустите скрипт ещё раз.');
                break;
            }
        }
        await sleep(4000);
    }
    const total = fs.readdirSync(OUT).filter((f) => f.endsWith('.jpg')).length;
    console.log('Итого файлов в img/: ' + total);
})();
