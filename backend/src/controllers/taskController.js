const db = require('../models');
const Joi = require('joi');

const taskSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow('', null),
  completed: Joi.boolean().optional()
});

exports.createTask = async (req, res, next) => {
  try {
    const { error } = taskSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const task = await db.Task.create({ ...req.body, userId: req.user.id });
    res.status(201).json(task);
  } catch (err) { next(err); }
};

exports.getTasks = async (req, res, next) => {
  try {
    const where = {};
    if (req.user.role !== 'admin') where.userId = req.user.id;
    const tasks = await db.Task.findAll({ where, order: [['createdAt', 'DESC']] });
    res.json(tasks);
  } catch (err) { next(err); }
};

exports.getTask = async (req, res, next) => {
  try {
    const t = await db.Task.findByPk(req.params.id);
    if (!t) return res.status(404).json({ error: 'Not found' });
    if (req.user.role !== 'admin' && t.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    res.json(t);
  } catch (err) { next(err); }
};

exports.updateTask = async (req, res, next) => {
  try {
    const task = await db.Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ error: 'Not found' });
    if (req.user.role !== 'admin' && task.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    await task.update(req.body);
    res.json(task);
  } catch (err) { next(err); }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const task = await db.Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ error: 'Not found' });
    if (req.user.role !== 'admin' && task.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    await task.destroy();
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};
