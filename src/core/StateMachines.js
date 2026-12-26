const JOB_STATES = ['NEW', 'PLAYING', 'WAIT_3DS', 'OTP_IN', 'DONE', 'DEAD'];
const JOB_LEGAL = {
    NEW: ['PLAYING'],
    PLAYING: ['WAIT_3DS', 'DONE', 'DEAD'],
    WAIT_3DS: ['OTP_IN', 'DEAD'],
    OTP_IN: ['DONE', 'DEAD'],
    DONE: [],
    DEAD: ['NEW']
};
const PAY_STATES = ['OPEN', 'CAPTURED', 'PAID', 'DEAD'];
const PAY_LEGAL = {
    OPEN: ['CAPTURED', 'DEAD'],
    CAPTURED: ['PAID', 'DEAD'],
    PAID: [],
    DEAD: ['OPEN']
};

function canGo(map, cur, next) {
    return (map[cur] || []).includes(next);
}
function guard(map, cur, next) {
    if (!canGo(map, cur, next)) throw new Error(`illegal ${cur}->${next}`);
    return true;
}

module.exports = { JOB_STATES, JOB_LEGAL, PAY_STATES, PAY_LEGAL, canGo, guard };