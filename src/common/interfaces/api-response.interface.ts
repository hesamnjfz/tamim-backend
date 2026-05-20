/** استاندارد پاسخ موفق / خطای API */
export interface ApiSuccessResponse<T = unknown> {
  status: 'success';
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  status: 'error';
  message: string;
  data: null;
}
