import type { OrderStatus } from "@/lib/constants";

export interface PedidoCreado {
  id: string;
  referencia: string;
  estado: OrderStatus;
  totalAmount: number | null;
  fechaDeseada: string;
}

export interface CrearPedidoData {
  pedido: PedidoCreado;
  resumenWhatsApp: string;
}
