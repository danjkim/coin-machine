export interface ServerStatus {
  message: string;
  timestamp: string;
  status: string;
  version: string;
  authentication: 'none' | 'required';
  user?: UserInfo;
}

export interface HelloResponse {
  message: string;
  timestamp: string;
  authentication: 'none' | 'required';
  user?: UserInfo;
}

export interface EchoResponse {
  message: string;
  data: any;
  timestamp: string;
  authentication: 'none' | 'required';
  user?: UserInfo;
}

export interface UserInfo {
  id: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

export interface PaymentDetails {
  amount: string;
  currency: string;
  walletAddress: string;
  network: string;
  expiresAt: string;
}

export interface PaymentInitiationResponse {
  message: string;
  paymentId: string;
  paymentDetails: PaymentDetails;
  instructions: string[];
  timestamp: string;
}

export interface PaymentVerificationResponse {
  message: string;
  token: string;
  type: string;
  expiresIn: string;
  paymentId: string;
  transactionId: string;
  verificationDetails: {
    valid: boolean;
    message: string;
    confirmations: number;
    amount: string;
    currency: string;
  };
  timestamp: string;
}

export interface PaymentStatusResponse {
  paymentId: string;
  status: string;
  amount: string;
  currency: string;
  walletAddress: string;
  expiresAt: string;
  createdAt: string;
}

export interface RootResponse {
  message: string;
  endpoints: {
    [key: string]: {
      [key: string]: string;
    };
  };
  authentication: {
    header: string;
    note: string;
  };
  payment: {
    cost: string;
    network: string;
    confirmations: number;
  };
  timestamp: string;
}

export interface ApiError {
  error: string;
  message: string;
  code: string;
  availableEndpoints?: string[];
}
