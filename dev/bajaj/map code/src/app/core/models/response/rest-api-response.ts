export interface RestAPIResponse<T> {
  success: boolean;
  timestamp: string;
  status: number;
  error: string;
  code: string;
  message: string | any;
  data: T;
}
