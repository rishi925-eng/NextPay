const scheduledPaymentService = require('../services/scheduledPaymentService');

const createSchedule = async (req, res, next) => {
  try {
    const result = await scheduledPaymentService.createSchedule(req.user.userId, req.body);
    res.status(201).json({ success: true, data: { schedule: result } });
  } catch (error) { next(error); }
};

const getSchedules = async (req, res, next) => {
  try {
    const schedules = await scheduledPaymentService.getSchedules(req.user.userId);
    res.status(200).json({ success: true, data: { schedules } });
  } catch (error) { next(error); }
};

const cancelSchedule = async (req, res, next) => {
  try {
    const result = await scheduledPaymentService.cancelSchedule(req.user.userId, req.params.id);
    res.status(200).json({ success: true, data: result });
  } catch (error) { next(error); }
};

module.exports = { createSchedule, getSchedules, cancelSchedule };
