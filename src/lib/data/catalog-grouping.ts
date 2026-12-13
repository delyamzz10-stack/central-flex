import type { CatalogItem, CityGroup, StateGroup } from "@/types/domain";

export function groupItemsByCity(items: CatalogItem[]): CityGroup[] {
  const map = new Map<string, CityGroup>();

  for (const item of items) {
    const key = `${item.sigla}|${item.estado}|${item.cidade}|${item.zip}`;
    let group = map.get(key);
    if (!group) {
      group = {
        sigla: item.sigla,
        estado: item.estado,
        cidade: item.cidade,
        zip: item.zip,
        masculinas: 0,
        femininas: 0,
        total: 0,
        menorPrecoCentavos: item.precoCentavos,
        itens: [],
      };
      map.set(key, group);
    }

    if (item.genero === "masculino") {
      group.masculinas += 1;
    } else {
      group.femininas += 1;
    }
    group.total += 1;
    if (item.precoCentavos < group.menorPrecoCentavos) {
      group.menorPrecoCentavos = item.precoCentavos;
    }
    group.itens.push(item);
  }

  for (const group of map.values()) {
    group.itens.sort((a, b) => a.nome.localeCompare(b.nome));
  }

  return Array.from(map.values()).sort(
    (a, b) =>
      a.estado.localeCompare(b.estado) || a.cidade.localeCompare(b.cidade)
  );
}

export function groupCitiesByState(cities: CityGroup[]): StateGroup[] {
  const map = new Map<string, StateGroup>();

  for (const city of cities) {
    let state = map.get(city.estado);
    if (!state) {
      state = {
        sigla: city.sigla,
        estado: city.estado,
        cidadesCount: 0,
        totalItens: 0,
        menorPrecoCentavos: city.menorPrecoCentavos,
      };
      map.set(city.estado, state);
    }
    state.cidadesCount += 1;
    state.totalItens += city.total;
    if (city.menorPrecoCentavos < state.menorPrecoCentavos) {
      state.menorPrecoCentavos = city.menorPrecoCentavos;
    }
  }

  return Array.from(map.values()).sort((a, b) => b.totalItens - a.totalItens);
}
