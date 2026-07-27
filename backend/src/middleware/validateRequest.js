const validateRequest = (schema) => async (req, res, next) => {
  try {
    await schema.parseAsync(req.body);
    next();
  } catch (error) {
    if (error.name === 'ZodError') {
      const formattedErrors = error.errors.map(err => ({
        path: err.path.join('.'),
        message: err.message
      }));
      return res.status(400).json({ success: false, error: 'Validation failed', details: formattedErrors });
    }
    return res.status(500).json({ success: false, error: 'Internal server error during validation' });
  }
};

module.exports = validateRequest;
