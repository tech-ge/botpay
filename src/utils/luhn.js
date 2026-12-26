module.exports = function luhn(num) {
    const s = String(num).replace(/\D/g, '');
    if (s.length < 12 || s.length > 19) return false;
    let sum = 0, alt = false;
    for (let i = s.length - 1; i >= 0; i--) {
        let n = +s[i];
        if (alt) { n *= 2; if (n > 9) n -= 9; }
        sum += n; alt = !alt;
    }
    return sum % 10 === 0;
};