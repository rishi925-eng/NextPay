const crypto = require('crypto');
const { prisma } = require('../config/db');
const logger = require('../utils/logger');

async function registerWebhook(userId, { url, events }) {
  const secret = crypto.randomUUID();

  const webhook = await prisma.webhook.create({
    data: {
      userId,
      url,
      events: Array.isArray(events) ? events.join(',') : events,
      secret,
      isActive: true
    }
  });

  return webhook;
}

async function getWebhooks(userId) {
  return prisma.webhook.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });
}

async function deleteWebhook(userId, webhookId) {
  const webhook = await prisma.webhook.findUnique({ where: { id: webhookId } });
  if (!webhook) throw Object.assign(new Error('Webhook not found'), { statusCode: 404 });
  if (webhook.userId !== userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 403 });

  await prisma.webhook.delete({ where: { id: webhookId } });
  return { message: 'Webhook deleted' };
}

async function triggerWebhooks(event, payload) {
  try {
    const webhooks = await prisma.webhook.findMany({ where: { isActive: true } });
    const matching = webhooks.filter(w => w.events.split(',').map(e => e.trim()).includes(event));

    for (const webhook of matching) {
      fireWebhook(webhook, event, payload);
    }
  } catch (err) {
    logger.error('[WEBHOOK] Trigger error', err);
  }
}

function fireWebhook(webhook, event, payload) {
  const body = JSON.stringify({ event, data: payload, timestamp: new Date().toISOString() });

  // Create HMAC signature
  const signature = crypto.createHmac('sha256', webhook.secret).update(body).digest('hex');

  try {
    const url = new URL(webhook.url);
    const isHttps = url.protocol === 'https:';
    const httpModule = isHttps ? require('https') : require('http');

    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        'X-NextPay-Signature': signature,
        'X-NextPay-Event': event
      },
      timeout: 5000
    };

    const req = httpModule.request(options, (res) => {
      let resBody = '';
      res.on('data', (chunk) => { resBody += chunk; });
      res.on('end', async () => {
        try {
          await prisma.webhookLog.create({
            data: {
              webhookId: webhook.id,
              event,
              payload: body.substring(0, 2000),
              statusCode: res.statusCode,
              response: resBody.substring(0, 500),
              success: res.statusCode >= 200 && res.statusCode < 300
            }
          });
        } catch (e) { /* ignore logging errors */ }
      });
    });

    req.on('error', async (err) => {
      logger.warn(`[WEBHOOK] Failed to fire webhook ${webhook.id}: ${err.message}`);
      try {
        await prisma.webhookLog.create({
          data: {
            webhookId: webhook.id,
            event,
            payload: body.substring(0, 2000),
            statusCode: 0,
            response: err.message,
            success: false
          }
        });
      } catch (e) { /* ignore */ }
    });

    req.on('timeout', () => { req.destroy(); });
    req.write(body);
    req.end();

    logger.info(`[WEBHOOK] Fired ${event} to ${webhook.url}`);
  } catch (err) {
    logger.warn(`[WEBHOOK] Error firing webhook ${webhook.id}: ${err.message}`);
  }
}

async function getWebhookLogs(userId, webhookId) {
  const webhook = await prisma.webhook.findUnique({ where: { id: webhookId } });
  if (!webhook) throw Object.assign(new Error('Webhook not found'), { statusCode: 404 });
  if (webhook.userId !== userId) throw Object.assign(new Error('Unauthorized'), { statusCode: 403 });

  return prisma.webhookLog.findMany({
    where: { webhookId },
    orderBy: { createdAt: 'desc' },
    take: 50
  });
}

module.exports = { registerWebhook, getWebhooks, deleteWebhook, triggerWebhooks, getWebhookLogs };
