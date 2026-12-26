async function detect(page, successSel, timeout = 13000) {
    const sel = 'iframe[name*="3d" i], iframe[src*="acs" i], iframe[title*="3d" i], input[autocomplete="one-time-code"], input[name*="otp" i]';
    const hit = await Promise.race([
        page.waitForSelector(sel, { timeout }).then(() => '3ds').catch(() => false),
        page.waitForSelector(successSel, { timeout }).then(() => 'ok').catch(() => false),
        new Promise((r) => setTimeout(() => r(false), timeout))
    ]);
    if (hit !== '3ds') return null;
    const acs = page.frames().find((f) => /acs|3d|secure|auth/i.test(f.url()));
    return acs || page.mainFrame();
}

async function fillOtp(frame, code) {
    const sel = 'input[type="tel"], input[autocomplete="one-time-code"], input[name*="otp" i], input[maxlength="6"], input[maxlength="8"], input[type="text"]';
    const el = await frame.$(sel).catch(() => null);
    if (!el) throw new Error('otp field not found');
    await el.fill('').catch(() => {});
    await el.type(String(code), { delay: 90 });
    await new Promise((r) => setTimeout(r, 300));
    const submit = await frame.$('button[type="submit"], input[type="submit"], button').catch(() => null);
    if (submit) await submit.click().catch(() => {});
    else await el.press('Enter').catch(() => {});
}

module.exports = { detect, fillOtp };