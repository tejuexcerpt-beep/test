const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/productivityController');
const { protect, authorize } = require('../middleware/auth');

const ALLOWED = ['crm', 'super_admin', 'sub_admin'];
const mw = [protect, authorize(...ALLOWED)];

// Summary
router.get('/summary', ...mw, ctrl.getSummary);

// Tasks
router.get   ('/tasks',      ...mw, ctrl.tasks.list);
router.post  ('/tasks',      ...mw, ctrl.tasks.create);
router.put   ('/tasks/:id',  ...mw, ctrl.tasks.update);
router.delete('/tasks/:id',  ...mw, ctrl.tasks.remove);

// Activities
router.get   ('/activities',      ...mw, ctrl.activities.list);
router.post  ('/activities',      ...mw, ctrl.activities.create);
router.put   ('/activities/:id',  ...mw, ctrl.activities.update);
router.delete('/activities/:id',  ...mw, ctrl.activities.remove);

// Notes
router.get   ('/notes',      ...mw, ctrl.notes.list);
router.post  ('/notes',      ...mw, ctrl.notes.create);
router.put   ('/notes/:id',  ...mw, ctrl.notes.update);
router.delete('/notes/:id',  ...mw, ctrl.notes.remove);

// Documents
router.get   ('/docs',      ...mw, ctrl.docs.list);
router.post  ('/docs',      ...mw, ctrl.docs.create);
router.put   ('/docs/:id',  ...mw, ctrl.docs.update);
router.delete('/docs/:id',  ...mw, ctrl.docs.remove);

// Follow-Ups
router.get   ('/follow-ups',      ...mw, ctrl.followUps.list);
router.post  ('/follow-ups',      ...mw, ctrl.followUps.create);
router.put   ('/follow-ups/:id',  ...mw, ctrl.followUps.update);
router.delete('/follow-ups/:id',  ...mw, ctrl.followUps.remove);

// Visits
router.get   ('/visits',      ...mw, ctrl.visits.list);
router.post  ('/visits',      ...mw, ctrl.visits.create);
router.put   ('/visits/:id',  ...mw, ctrl.visits.update);
router.delete('/visits/:id',  ...mw, ctrl.visits.remove);

// Route Plans
router.get   ('/routes',      ...mw, ctrl.routes.list);
router.post  ('/routes',      ...mw, ctrl.routes.create);
router.put   ('/routes/:id',  ...mw, ctrl.routes.update);
router.delete('/routes/:id',  ...mw, ctrl.routes.remove);

module.exports = router;
