// Shape of materials/order.json — the Django API returns the same structure.

export type ItemStatus = 'matched' | 'pending' | 'unavailable'
export type PaymentStatus = 'unpaid' | 'partially_paid' | 'paid' | 'refunded'

export interface Payer {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  isFictional: boolean
  note: string
}

export interface Invoice {
  number: string
  filename: string
  url: string
  isTraining: boolean
  note: string
}

export interface OrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: ItemStatus
}

export interface Order {
  number: string
  status?: string
  paymentStatus: PaymentStatus
  processedCount: number
  totalCount: number
  currency: string
  totalKopecks: number
  payer: Payer
  invoice: Invoice | null
  items: OrderItem[]
  processingNote: string
}
