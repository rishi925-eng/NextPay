const logger = {
  formatMessage(level, message, meta) {
    const timestamp = new Date().toISOString();
    let metaStr = '';
    if (meta) {
      if (meta instanceof Error) {
        metaStr = ` ${meta.stack}`;
      } else {
        try {
          metaStr = ` ${JSON.stringify(meta)}`;
        } catch (e) {
          metaStr = ` [unserializable meta]`;
        }
      }
    }
    return `[${timestamp}] [${level}] ${message}${metaStr}`;
  },

  info(message, meta) {
    console.log(this.formatMessage('INFO', message, meta));
  },

  warn(message, meta) {
    console.warn(this.formatMessage('WARN', message, meta));
  },

  error(message, meta) {
    console.error(this.formatMessage('ERROR', message, meta));
  }
};

module.exports = logger;
