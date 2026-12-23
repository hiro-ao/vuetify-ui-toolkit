import { ref } from 'vue';
import type { Ref } from 'vue';
import type { FormValue } from './useFormConfigs';

export interface ApiFormRequestOptions {
  validateField?: string;
  fetch?: {
    headers?: Record<string, string>;
  };
}

export type ApiFormErrors = Record<string, string | string[]>;

type ApiClientResponse<TResponse> = {
  data: TResponse | null;
  error: unknown | null;
};

type ApiRequest = (...args: never[]) => Promise<unknown>;
type ApiEndpoint = (...args: never[]) => Promise<{
  data: unknown;
  error: unknown;
}>;
type ApiRequestResult<TRequest extends ApiRequest> =
  Awaited<ReturnType<TRequest>>;
type ApiRequestResponse<TRequest extends ApiRequest> =
  ApiRequestResult<TRequest> extends { data: infer TData; error: unknown }
    ? Exclude<TData, null | undefined>
    : ApiRequestResult<TRequest>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isApiClientResponse = (
  value: unknown,
): value is ApiClientResponse<unknown> =>
  isRecord(value) && 'data' in value && 'error' in value;

const isApiFormErrors = (value: unknown): value is ApiFormErrors =>
  isRecord(value) &&
  Object.keys(value).length > 0 &&
  Object.values(value).every(
    (messages) =>
      typeof messages === 'string' ||
      (Array.isArray(messages) &&
        messages.every((message) => typeof message === 'string')),
  );

const getDefaultValidationErrors = (
  error: unknown,
): ApiFormErrors | undefined => {
  if (!isRecord(error)) return undefined;

  const body =
    isRecord(error.response) && 'data' in error.response
      ? error.response.data
      : 'value' in error
        ? error.value
        : error;

  if (!isRecord(body) || !isApiFormErrors(body.errors)) {
    return undefined;
  }

  return body.errors;
};

export interface ApiFormOptions<TData, TResponse> {
  request: (
    data: TData,
    options?: ApiFormRequestOptions,
  ) => Promise<TResponse>;
  getValidationErrors?: (error: unknown) => ApiFormErrors | undefined;
  onSuccess?: (response: TResponse) => void | Promise<void>;
}

export interface ApiFormEndpointOptions<TRequest extends ApiEndpoint> {
  request: TRequest;
  getValidationErrors?: (error: unknown) => ApiFormErrors | undefined;
  onSuccess?: (
    response: ApiRequestResponse<TRequest>,
  ) => void | Promise<void>;
}

interface ApiFormResult<TData, TResponse> {
  isSubmitting: Ref<boolean>;
  serverErrors: Ref<ApiFormErrors>;
  handlePrecognition: (payload: {
    field: string;
    data: TData;
  }) => Promise<void>;
  handleSubmit: (data: TData) => Promise<void>;
}

type InternalApiFormOptions = {
  request: ApiRequest;
  getValidationErrors?: (error: unknown) => ApiFormErrors | undefined;
  onSuccess?: (...args: never[]) => void | Promise<void>;
};

export function useApiForm<TRequest extends ApiEndpoint>(
  options: ApiFormEndpointOptions<TRequest>,
): ApiFormResult<Record<string, FormValue>, ApiRequestResponse<TRequest>>;
export function useApiForm<TData, TResponse>(
  options: ApiFormOptions<TData, TResponse>,
): ApiFormResult<TData, TResponse>;
export function useApiForm(
  options: InternalApiFormOptions,
): unknown {
  const isSubmitting = ref(false);
  const serverErrors = ref<ApiFormErrors>({});

  const sendRequest = async (
    data: Record<string, FormValue>,
    validateField?: string,
  ): Promise<{ success: true; response: unknown } | { success: false }> => {
    try {
      const requestOptions: ApiFormRequestOptions = validateField
        ? {
            validateField,
            fetch: {
              headers: {
                Precognition: 'true',
                'Precognition-Validate-Only': validateField,
              },
            },
          }
        : {};
      const result: unknown = await Reflect.apply(
        options.request,
        undefined,
        [data, requestOptions],
      );
      let response: unknown;

      if (isApiClientResponse(result)) {
        if (result.error) throw result.error;
        if (result.data === null || result.data === undefined) {
          if (!validateField) {
            throw new Error('APIリクエストの結果を取得できませんでした。');
          }
        } else {
          response = result.data;
        }
      } else {
        response = result;
      }

      if (validateField) {
        delete serverErrors.value[validateField];
      }

      return { success: true, response };
    } catch (error) {
      const errors = options.getValidationErrors
        ? options.getValidationErrors(error)
        : getDefaultValidationErrors(error);
      if (!errors) throw error;

      if (validateField) {
        const fieldError = errors[validateField];
        if (fieldError) {
          serverErrors.value[validateField] = fieldError;
        } else {
          delete serverErrors.value[validateField];
        }
      } else {
        serverErrors.value = errors;
      }

      return { success: false };
    }
  };

  const handlePrecognition = async ({
    field,
    data,
  }: {
    field: string;
    data: Record<string, FormValue>;
  }) => {
    await sendRequest(data, field);
  };

  const handleSubmit = async (data: Record<string, FormValue>) => {
    isSubmitting.value = true;
    serverErrors.value = {};

    try {
      const result = await sendRequest(data);
      if (result.success) {
        if (options.onSuccess) {
          await Reflect.apply(options.onSuccess, undefined, [result.response]);
        }
      }
    } finally {
      isSubmitting.value = false;
    }
  };

  return {
    isSubmitting,
    serverErrors,
    handlePrecognition,
    handleSubmit,
  };
}
