// Tipos del dominio admin.
export interface AdminUser {
  id: number;
  username: string;
  name: string;
  email: string | null;
  phone: string | null;
  document_type: string | null;
  document_number: string | null;
  role_name: string;
  role_label: string;
  role_id: number;
  is_active: boolean;
  last_login: string | null;
  created_at: string;
  updated_at: string;
  vehicle_type: string | null;
  vehicle_plate: string | null;
  restaurant_id: number | null;
  branch_id: number | null;
  supplier_id: number | null;
  restaurant_name?: string;
  branch_name?: string;
  supplier_name?: string;
}

export interface Role {
  id: number;
  name: string;
  display_name: string;
}

export interface AdminUserFormState {
  username: string;
  password: string;
  name: string;
  email: string;
  phone: string;
  document_type: string;
  document_number: string;
  role_id: number;
  vehicle_type: string;
  vehicle_plate: string;
}
