function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function rnd(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function rndInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

module.exports = { sleep, rnd, rndInt, pick };