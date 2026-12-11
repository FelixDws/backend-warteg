const menuService = require('../services/menuService');
const { ok } = require('../utils/response');

async function list(req, res, next) {
  try {
    ok(res, 200, await menuService.list());
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    ok(res, 201, await menuService.create(req.body));
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    ok(res, 200, await menuService.update(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await menuService.remove(req.params.id);
    ok(res, 200, { message: 'menu dihapus' });
  } catch (err) {
    next(err);
  }
}

async function reset(req, res, next) {
  try {
    ok(res, 200, await menuService.reset());
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, remove, reset };
