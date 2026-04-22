export interface UserProfile {
  uid: string;
  name: string;
  father_name: string;
  cnic: string;
  phone: string;
  whatsapp: string;
  easypaisa: string;
  jazzcash: string;
  dealer_id: string;
  zone_id: string;
  status: 'pending' | 'approved' | 'blocked';
  points: number;
  bonus_points: number;
  role: 'user' | 'admin';
  created_at: string;
}

export interface Dealer {
  id: string;
  dealer_name: string;
  dealer_code: string;
  province: string;
  city: string;
  zone: string;
  qr_code: string;
  created_at: string;
}

export interface Installation {
  id: string;
  user_id: string;
  customer_name: string;
  phone: string;
  address: string;
  location: { lat: number; lng: number };
  installation_photo: string;
  invoice_photo: string;
  status: 'pending' | 'approved' | 'rejected';
  points_awarded: number;
  created_at: string;
}

export interface Withdrawal {
  id: string;
  user_id: string;
  points: number;
  payment_method: 'easypaisa' | 'jazzcash';
  payment_number: string;
  status: 'pending' | 'completed' | 'rejected';
  created_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  points: number;
  status: 'active' | 'used';
  used_by?: string;
  used_at?: string;
}
