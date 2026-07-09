import Joi from 'joi';
import { JOB_TYPES } from '../queues/queue.constants.js';

export const createJobSchema = Joi.object({
  jobType: Joi.string()
    .valid(...Object.values(JOB_TYPES))
    .required(),
  payload: Joi.object().default({}),
  priority: Joi.number().min(1).max(10).optional(),
  delay: Joi.number().min(0).optional(),
});

export function validate(schema, data) {
  const { error, value } = schema.validate(data, { abortEarly: false });
  if (error) {
    const message = error.details.map((d) => d.message).join(', ');
    const err = new Error(message);
    err.statusCode = 400;
    throw err;
  }
  return value;
}