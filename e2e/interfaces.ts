import type { Page } from '@playwright/test';

interface RequestParamInput {
  key: string;
  value: string;
  enabled?: boolean;
}

interface RequestHeaderInput {
  key: string;
  value: string;
  enabled?: boolean;
}

interface EnvironmentVariableInput {
  key: string;
  value: string;
  isSecret?: boolean;
}

interface ExecutionResultAssertion {
  status: number;
  statusText?: string;
}

interface TestPageContext {
  page: Page;
}

type SupportedHttpMethod =
  | 'GET'
  | 'POST'
  | 'PUT'
  | 'PATCH'
  | 'DELETE'
  | 'HEAD'
  | 'OPTIONS';

interface ParsedCurlRequest {
  index: number;
  name: string;
  method: SupportedHttpMethod;
  url: string;
  headers: RequestHeaderInput[];
  body?: string;
}

interface MockHttpbinResponse {
  status: number;
  statusText: string;
  contentType?: string;
  headers: Record<string, string>;
  body: string | Uint8Array;
}

interface ICurlFileParser {
  parseContent(rawContent: string): ParsedCurlRequest[];
  parseFile(filePath: string): ParsedCurlRequest[];
}

interface IHttpbinMockService {
  buildResponse(
    method: string,
    url: string,
    headers: Record<string, string>,
    body?: string,
  ): MockHttpbinResponse;
}

export type {
  RequestParamInput,
  RequestHeaderInput,
  EnvironmentVariableInput,
  ExecutionResultAssertion,
  TestPageContext,
  SupportedHttpMethod,
  ParsedCurlRequest,
  MockHttpbinResponse,
  ICurlFileParser,
  IHttpbinMockService,
};

