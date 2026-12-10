import { CorsProxyService } from './cors-proxy.service';
import { InterceptorManager } from './interceptor-manager';
import { RequestBuilder } from './request-builder';
import { ResponseParser } from './response-parser';
import { RetryHandler } from './retry-handler';
import { createTrexClient, TrexClient } from './trex-client';
import { TrexError, TrexHttpError } from './trex-errors';

export type {
  CorsProxyConfig,
  ErrorInterceptor,
  HttpMethod,
  ICorsProxyService,
  IInterceptorManager,
  InferSchemaType,
  ITrexClient,
  QueryParams,
  QueryParamValue,
  RequestInterceptor,
  ResponseInterceptor,
  ResponseType,
  TrexClientConfig,
  TrexErrorCode,
  TrexRequestConfig,
  TrexResponse,
  TrexRetryConfig,
} from './interfaces';

export {
  CorsProxyService,
  createTrexClient,
  InterceptorManager,
  RequestBuilder,
  ResponseParser,
  RetryHandler,
  TrexClient,
  TrexError,
  TrexHttpError,
};
