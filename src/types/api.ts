export interface ApiErrorResponse {
  message: string;
  errors?: Array<{
    msg: string;
    param: string;
    location: string;
  }>; 
}