export interface CategoryOption {
  value: string;
  label: string;
}

export const RESTAURANT_CATEGORIES: CategoryOption[] = [
  { value: 'latino', label: 'Latino & Comida Típica' },
  { value: 'hamburguesas', label: 'Hamburguesas & Rápida' },
  { value: 'pizzeria', label: 'Pizzería & Italiana' },
  { value: 'bbq', label: 'Parrilla & BBQ' },
  { value: 'asiatico', label: 'Asiático & Sushi' },
  { value: 'brunch', label: 'Brunch & Cafetería' },
  { value: 'postres', label: 'Postres & Repostería' },
  { value: 'saludable', label: 'Saludable & Bowls' },
  { value: 'mariscos', label: 'Mariscos & Cevichería' },
  { value: 'panaderia', label: 'Panadería & Pastelería' },
];

export const SUPPLIER_CATEGORIES: CategoryOption[] = [
  { value: 'Abarrotes y General', label: 'Abarrotes y General' },
  { value: 'Carnes y Proteínas', label: 'Carnes y Proteínas' },
  { value: 'Frutas y Verduras', label: 'Frutas y Verduras' },
  { value: 'Lácteos y Huevos', label: 'Lácteos y Huevos' },
  { value: 'Bebidas y Licores', label: 'Bebidas y Licores' },
  { value: 'Panadería e Insumos', label: 'Panadería e Insumos' },
  { value: 'Congelados y Mariscos', label: 'Congelados y Mariscos' },
  { value: 'Empaques y Aseo', label: 'Empaques y Aseo' },
];

export function getCategoriesForBusiness(
  kind: 'restaurant' | 'supplier',
  currentValue?: string | null
): CategoryOption[] {
  const base = kind === 'restaurant' ? RESTAURANT_CATEGORIES : SUPPLIER_CATEGORIES;
  const trimmed = (currentValue || '').trim();
  if (trimmed && !base.some((c) => c.value === trimmed)) {
    return [{ value: trimmed, label: trimmed }, ...base];
  }
  return base;
}
