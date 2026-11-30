import { z } from 'zod';

const postmanEnvironmentValueSchema = z.object({
  key: z.string(),
  value: z.union([z.string(), z.number(), z.boolean(), z.null()]).optional(),
  type: z.string().optional(),
  enabled: z.boolean().optional(),
});

const postmanEnvironmentSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1),
  values: z.array(postmanEnvironmentValueSchema),
  _postman_variable_scope: z.string().optional(),
});

const trexEnvironmentVariableSchema = z.object({
  key: z.string(),
  value: z.string().optional(),
  enabled: z.boolean().optional(),
});

const trexEnvironmentSchema = z.object({
  schema: z.string().optional(),
  name: z.string().trim().min(1),
  variables: z.array(trexEnvironmentVariableSchema),
});

export {
  postmanEnvironmentValueSchema,
  postmanEnvironmentSchema,
  trexEnvironmentVariableSchema,
  trexEnvironmentSchema,
};
