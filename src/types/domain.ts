export type UserRole = "comprador" | "admin";
export type ItemGender = "masculino" | "feminino";
export type ItemStatus = "disponivel" | "reservado" | "vendido";
export type PaymentMethod = "stripe" | "zelle";
export type CouponType = "fixo" | "percentual";
export type OrderStatus =
  | "pendente"
  | "aguardando_aprovacao"
  | "pago"
  | "entregue"
  | "cancelado";

export interface UserProfile {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  papel: UserRole;
  criadoEm: string;
}

export interface CatalogItem {
  id: string;
  nome: string;
  genero: ItemGender;
  sigla: string;
  estado: string;
  cidade: string;
  zip: string;
  precoCentavos: number;
  status: ItemStatus;
}

export interface AdminItem extends CatalogItem {
  observacaoAdmin: string;
  reservadoAte: string | null;
  criadoEm: string;
}

export interface CityGroup {
  sigla: string;
  estado: string;
  cidade: string;
  zip: string;
  masculinas: number;
  femininas: number;
  total: number;
  menorPrecoCentavos: number;
  itens: CatalogItem[];
}

export interface StateGroup {
  sigla: string;
  estado: string;
  cidadesCount: number;
  totalItens: number;
  menorPrecoCentavos: number;
}

export interface Coupon {
  codigo: string;
  tipo: CouponType;
  valor: number;
  ativo: boolean;
}

export interface OrderRecord {
  id: string;
  userId: string;
  compradorNome?: string;
  compradorEmail?: string;
  compradorTelefone?: string;
  metodo: PaymentMethod;
  comprovantePath: string;
  cupomCodigo: string | null;
  subtotalCentavos: number;
  descontoCentavos: number;
  totalCentavos: number;
  status: OrderStatus;
  criadoEm: string;
  itens: Array<{
    id: string;
    nome: string;
    cidade: string;
    estado: string;
    zip: string;
    precoCentavos: number;
  }>;
}
