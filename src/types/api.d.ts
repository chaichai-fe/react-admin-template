declare namespace API {
  interface Response<T = unknown> {
    code: number;
    data: T;
    message: string;
  }

  interface PaginationParams {
    page: number;
    pageSize: number;
  }

  interface PaginationResult<T> {
    list: T[];
    total: number;
  }
}
