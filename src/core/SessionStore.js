const db = require('../db/queries');

module.exports = {
    load: (id) => db.getSession(id),
    save: (id, storage) => db.setSession(id, storage)
};