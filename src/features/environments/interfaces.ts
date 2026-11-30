interface EnvironmentVariable {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

interface Environment {
  id: string;
  name: string;
  variables: EnvironmentVariable[];
  createdAt: number;
  updatedAt: number;
}

type EnvironmentImportFormat = 'postman' | 'trex';

interface ParsedEnvironmentVariable {
  key: string;
  value: string;
  enabled: boolean;
}

interface ParsedEnvironmentResult {
  name: string;
  variables: ParsedEnvironmentVariable[];
  format: EnvironmentImportFormat;
}

interface GenericEnvironmentProbe {
  name?: unknown;
  values?: unknown;
  variables?: unknown;
  schema?: unknown;
  _postman_variable_scope?: unknown;
}

interface IEnvironmentParserService {
  parse(jsonString: string): ParsedEnvironmentResult;
}

interface IEnvironmentRepository {
  getAll(): Environment[];
  getById(id: string): Environment | null;
  save(environment: Environment): void;
  delete(id: string): void;
}

interface IEnvironmentService {
  getEnvironments(): Environment[];
  getEnvironmentById(id: string): Environment | null;
  getActiveEnvironment(): Environment | null;
  setActiveEnvironment(id: string | null): void;
  createEnvironment(name: string): Environment;
  updateEnvironment(environment: Environment): Environment;
  deleteEnvironment(id: string): void;
  interpolate(text: string): string;
  setVariable(key: string, value: string): void;
  importEnvironment(jsonString: string): Environment;
  exportEnvironment(id: string): string;
}

export type {
  EnvironmentVariable,
  Environment,
  EnvironmentImportFormat,
  ParsedEnvironmentVariable,
  ParsedEnvironmentResult,
  GenericEnvironmentProbe,
  IEnvironmentParserService,
  IEnvironmentRepository,
  IEnvironmentService,
};

