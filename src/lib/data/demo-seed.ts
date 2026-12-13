import type { CatalogItem, ItemGender, OrderRecord } from "@/types/domain";

interface SeedCitySpec {
  sigla: string;
  estado: string;
  cidade: string;
  zip: string;
  precoCentavos: number;
  nomesMasc: string[];
  nomesFem: string[];
}

const CITY_SPECS: SeedCitySpec[] = [
  {
    sigla: "WA",
    estado: "Washington",
    cidade: "Greater Seattle Area",
    zip: "98201",
    precoCentavos: 25000,
    nomesMasc: ["Aaron", "Alex", "Benjamin", "Daniel", "Ethan", "Lucas"],
    nomesFem: ["Ana", "Anna", "April", "Arianna", "Chloe", "Elena", "Grace", "Hannah"],
  },
  {
    sigla: "CT",
    estado: "Connecticut",
    cidade: "Hartford & New Haven",
    zip: "06473",
    precoCentavos: 25000,
    nomesMasc: ["Caleb", "David", "Henry", "Leo", "Mason"],
    nomesFem: ["Camila", "Emma", "Julia", "Maya"],
  },
  {
    sigla: "OH",
    estado: "Ohio",
    cidade: "Dayton",
    zip: "45377",
    precoCentavos: 25000,
    nomesMasc: ["Gabriel", "Isaac", "Liam"],
    nomesFem: ["Isabella", "Nora", "Sofia"],
  },
  {
    sigla: "OH",
    estado: "Ohio",
    cidade: "Toledo",
    zip: "43460",
    precoCentavos: 25000,
    nomesMasc: ["Noah", "Owen", "Ryan"],
    nomesFem: ["Olivia", "Stella"],
  },
  {
    sigla: "OH",
    estado: "Ohio",
    cidade: "Cleveland",
    zip: "44130",
    precoCentavos: 25000,
    nomesMasc: ["Samuel", "Victor"],
    nomesFem: ["Clara", "Laura", "Mia", "Zoe"],
  },
  {
    sigla: "OH",
    estado: "Ohio",
    cidade: "Akron",
    zip: "44320",
    precoCentavos: 25000,
    nomesMasc: ["Arthur", "Nathan"],
    nomesFem: ["Alice", "Helena", "Livia"],
  },
  {
    sigla: "PA",
    estado: "Pennsylvania",
    cidade: "Pittsburgh",
    zip: "15126",
    precoCentavos: 25000,
    nomesMasc: [],
    nomesFem: ["Abigail", "Beatriz", "Eva", "Luna", "Marina", "Sarah"],
  },
  {
    sigla: "PA",
    estado: "Pennsylvania",
    cidade: "Allentown",
    zip: "18031",
    precoCentavos: 25000,
    nomesMasc: ["Diego", "Mateo", "Thomas"],
    nomesFem: ["Bianca", "Valentina"],
  },
  {
    sigla: "NJ",
    estado: "New Jersey",
    cidade: "Trenton & Freehold Township",
    zip: "08620",
    precoCentavos: 25000,
    nomesMasc: ["Bruno", "Rafael"],
    nomesFem: ["Amanda", "Carolina", "Fernanda", "Gabriela"],
  },
  {
    sigla: "IL",
    estado: "Illinois",
    cidade: "Chicago",
    zip: "60651",
    precoCentavos: 25000,
    nomesMasc: ["Carlos", "Eduardo", "Henrique", "Pedro"],
    nomesFem: ["Daniela", "Juliana", "Patricia"],
  },
];

function buildCityItems(spec: SeedCitySpec, cityIdx: number): CatalogItem[] {
  const pushList = (names: string[], genero: ItemGender): CatalogItem[] =>
    names.map((nome, idx) => ({
      id: `demo-${spec.sigla.toLowerCase()}-${cityIdx}-${genero[0]}-${idx + 1}`,
      nome,
      genero,
      sigla: spec.sigla,
      estado: spec.estado,
      cidade: spec.cidade,
      zip: spec.zip,
      precoCentavos: spec.precoCentavos,
      status: "disponivel",
    }));

  return [
    ...pushList(spec.nomesMasc, "masculino"),
    ...pushList(spec.nomesFem, "feminino"),
  ];
}

export const DEMO_CATALOG_ITEMS: CatalogItem[] = CITY_SPECS.flatMap((spec, i) =>
  buildCityItems(spec, i + 1)
);

export function getDemoOrdersForUser(userId: string): OrderRecord[] {
  return [
    {
      id: "CF-1043",
      userId,
      metodo: "zelle",
      comprovantePath: "demo/comprovante-1043.png",
      cupomCodigo: null,
      subtotalCentavos: 25000,
      descontoCentavos: 0,
      totalCentavos: 25000,
      status: "aguardando_aprovacao",
      criadoEm: "2026-12-13T14:20:00.000Z",
      itens: [
        {
          id: "demo-ord-item-1",
          nome: "Olivia",
          cidade: "Toledo",
          estado: "Ohio",
          zip: "43460",
          precoCentavos: 25000,
        },
      ],
    },
    {
      id: "CF-1042",
      userId,
      metodo: "stripe",
      comprovantePath: "",
      cupomCodigo: "BEMVINDO10",
      subtotalCentavos: 25000,
      descontoCentavos: 1000,
      totalCentavos: 24000,
      status: "pago",
      criadoEm: "2026-12-12T19:05:00.000Z",
      itens: [
        {
          id: "demo-ord-item-2",
          nome: "Aaron",
          cidade: "Greater Seattle Area",
          estado: "Washington",
          zip: "98201",
          precoCentavos: 25000,
        },
      ],
    },
    {
      id: "CF-1041",
      userId,
      metodo: "stripe",
      comprovantePath: "",
      cupomCodigo: null,
      subtotalCentavos: 25000,
      descontoCentavos: 0,
      totalCentavos: 25000,
      status: "entregue",
      criadoEm: "2026-12-10T16:40:00.000Z",
      itens: [
        {
          id: "demo-ord-item-3",
          nome: "Elena",
          cidade: "Hartford & New Haven",
          estado: "Connecticut",
          zip: "06473",
          precoCentavos: 25000,
        },
      ],
    },
  ];
}
