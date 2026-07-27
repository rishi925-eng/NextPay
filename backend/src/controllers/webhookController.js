const webhookService = require('../services/webhookService');

const registerWebhook = async (req, res, next) => {
  try {
    const result = await webhookService.registerWebhook(req.user.userId, req.body);
    res.status(201).json({ success: true, data: { webhook: result } });
  } catch (error) { next(error); }
};

const getWebhooks = async (req, res, next) => {
  try {
    const webhooks = await webhookService.getWebhooks(req.user.userId);
    res.status(200).json({ success: true, data: { webhooks } });
  } catch (error) { next(error); }
};

const deleteWebhook = async (req, res, next) => {
  try {
    const result = await webhookService.deleteWebhook(req.user.userId, req.params.id);
    res.status(200).json({ success: true, data: result });
  } catch (error) { next(error); }
};

const getWebhookLogs = async (req, res, next) => {
  try {
    const logs = await webhookService.getWebhookLogs(req.user.userId, req.params.id);
    res.status(200).json({ success: true, data: { logs } });
  } catch (error) { next(error); }
};

module.exports = { registerWebhook, getWebhooks, deleteWebhook, getWebhookLogs };
