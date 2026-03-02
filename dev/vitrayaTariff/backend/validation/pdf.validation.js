const Joi = require('joi');

const downloadPdf = {
  params: Joi.object().keys({
    filename: Joi.string().required().regex(/^[a-zA-Z0-9_\-\.]+\.pdf$/).messages({
      'string.pattern.base': 'Invalid filename format',
    }),
  }),
};

module.exports = {
  downloadPdf,
};
