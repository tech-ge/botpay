const { sleep, rnd } = require('../utils/helpers');

async function type(page, sel, txt) {
    const el = await page.$(sel);
    if (!el) throw new Error('no field ' + sel);
    await el.scrollIntoViewIfNeeded().catch(() => {});
    await el.click({ delay: rnd(20, 60) });
    await el.evaluate(node => { node.value = ''; });

    for (let i = 0; i < txt.length; i++) {
        await page.keyboard.type(txt[i], { delay: rnd(55, 185) });
        if (i % 2 === 0 && Math.random() > 0.7) {
            await sleep(rnd(200, 800));
        }
    }
}

async function wiggle(page) {
    try {
        const { w, h } = await page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
        await page.mouse.move(w / 2, h / 2);
        await sleep(rnd(100, 500));
        await page.mouse.move(rnd(100, w - 100), rnd(100, h - 100), { steps: rnd(8, 22) });
    } catch {}
}

const pause = (min = 300, max = 1200) => sleep(rnd(min, max));

async function warmPath(page, t) {
    await page.goto(t.home, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    await pause(1500, 3800);

    await page.evaluate(() => {
        window.scrollBy(0, rnd(100, 300));
        setTimeout(() => window.scrollBy(0, -rnd(50, 150)), rnd(500, 1500));
    });

    await pause(700, 1800);
    await wiggle(page);

    if (t.cart) {
        await page.goto(t.cart, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
        await pause(900, 2200);
    }

    await page.evaluate(() => {
        document.body.dispatchEvent(new Event('focus'));
        setTimeout(() => document.body.dispatchEvent(new Event('blur')), rnd(1000, 3000));
    });
}

module.exports = { type, wiggle, pause, warmPath };