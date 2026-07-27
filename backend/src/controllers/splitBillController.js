const splitBillService = require('../services/splitBillService');

const createSplitBill = async (req, res, next) => {
  try {
    const { title, totalAmount, participants } = req.body;
    const result = await splitBillService.createSplitBill(req.user.userId, { title, totalAmount, participants });
    res.status(201).json({ success: true, data: { splitBill: result } });
  } catch (error) { next(error); }
};

const getSplitBills = async (req, res, next) => {
  try {
    const bills = await splitBillService.getSplitBills(req.user.userId);
    res.status(200).json({ success: true, data: { splitBills: bills } });
  } catch (error) { next(error); }
};

const getSplitBillById = async (req, res, next) => {
  try {
    const bill = await splitBillService.getSplitBillById(req.params.id);
    res.status(200).json({ success: true, data: { splitBill: bill } });
  } catch (error) { next(error); }
};

const payShare = async (req, res, next) => {
  try {
    const result = await splitBillService.payShare(req.user.userId, req.params.id);
    res.status(200).json({ success: true, data: result });
  } catch (error) { next(error); }
};

module.exports = { createSplitBill, getSplitBills, getSplitBillById, payShare };
