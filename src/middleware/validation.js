const Joi = require("joi");

// Schema for individual price entry
const priceEntrySchema = Joi.object({
  date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
    .messages({
      "string.pattern.base": "Date must be in YYYY-MM-DD format",
      "any.required": "Date is required",
    }),
  price: Joi.number().positive().required().messages({
    "number.base": "Price must be a number",
    "number.positive": "Price must be positive",
    "any.required": "Price is required",
  }),
});

// Schema for individual batch
const batchSchema = Joi.object({
  batch_id: Joi.string().required().messages({
    "any.required": "batch_id is required",
  }),
  animal_type: Joi.string()
    .valid("cattle", "pig", "sheep", "goat", "chicken", "turkey")
    .required()
    .messages({
      "any.only":
        "animal_type must be one of: cattle, pig, sheep, goat, chicken, turkey",
      "any.required": "animal_type is required",
    }),
  price_history: Joi.array()
    .items(priceEntrySchema)
    .min(1)
    .required()
    .messages({
      "array.min": "At least one price entry is required",
      "any.required": "price_history is required",
    }),
});

// Main request schema
const analyzePricesSchema = Joi.object({
  price_histories: Joi.array().items(batchSchema).min(1).required().messages({
    "array.min": "At least one price history is required",
    "any.required": "price_histories is required",
  }),
});

const validateAnalyzePrices = (req, res, next) => {
  const { error, value } = analyzePricesSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const errorDetails = error.details.map((detail) => ({
      field: detail.path.join("."),
      message: detail.message,
    }));

    return res.status(400).json({
      error: "Validation failed",
      details: errorDetails,
    });
  }

  // Add validated data to request
  req.validatedData = value;
  next();
};

module.exports = {
  validateAnalyzePrices,
};
