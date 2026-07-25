export type Region = {
  id: string
  nom: string
  chefLieu: string
}

// 31 régions + 2 districts autonomes (Abidjan, Yamoussoukro) — découpage
// administratif de la Côte d'Ivoire. Centralisé ici (jamais codé en dur,
// §9 du CLAUDE.md) pour être partagé entre apps/mobile, apps/api et
// apps/admin via le workspace @agridess/shared.
export const REGIONS: Region[] = [
  { id: 'abidjan', nom: 'Abidjan (District autonome)', chefLieu: 'Abidjan' },
  { id: 'yamoussoukro', nom: 'Yamoussoukro (District autonome)', chefLieu: 'Yamoussoukro' },
  { id: 'agneby-tiassa', nom: 'Agnéby-Tiassa', chefLieu: 'Agboville' },
  { id: 'bafing', nom: 'Bafing', chefLieu: 'Touba' },
  { id: 'bagoue', nom: 'Bagoué', chefLieu: 'Boundiali' },
  { id: 'belier', nom: 'Bélier', chefLieu: 'Toumodi' },
  { id: 'bere', nom: 'Béré', chefLieu: 'Mankono' },
  { id: 'bounkani', nom: 'Bounkani', chefLieu: 'Bouna' },
  { id: 'cavally', nom: 'Cavally', chefLieu: 'Guiglo' },
  { id: 'folon', nom: 'Folon', chefLieu: 'Minignan' },
  { id: 'gbeke', nom: 'Gbêkê', chefLieu: 'Bouaké' },
  { id: 'gbokle', nom: 'Gbôklé', chefLieu: 'Sassandra' },
  { id: 'gontougo', nom: 'Gontougo', chefLieu: 'Bondoukou' },
  { id: 'grands-ponts', nom: 'Grands-Ponts', chefLieu: 'Dabou' },
  { id: 'guemon', nom: 'Guémon', chefLieu: 'Duékoué' },
  { id: 'hambol', nom: 'Hambol', chefLieu: 'Katiola' },
  { id: 'haut-sassandra', nom: 'Haut-Sassandra', chefLieu: 'Daloa' },
  { id: 'iffou', nom: 'Iffou', chefLieu: 'Daoukro' },
  { id: 'indenie-djuablin', nom: 'Indénié-Djuablin', chefLieu: 'Abengourou' },
  { id: 'kabadougou', nom: 'Kabadougou', chefLieu: 'Odienné' },
  { id: 'loh-djiboua', nom: 'Lôh-Djiboua', chefLieu: 'Divo' },
  { id: 'marahoue', nom: 'Marahoué', chefLieu: 'Bouaflé' },
  { id: 'moronou', nom: 'Moronou', chefLieu: 'Bongouanou' },
  { id: 'nawa', nom: 'Nawa', chefLieu: 'Soubré' },
  { id: 'nzi', nom: "N'Zi", chefLieu: 'Dimbokro' },
  { id: 'poro', nom: 'Poro', chefLieu: 'Korhogo' },
  { id: 'san-pedro', nom: 'San-Pédro', chefLieu: 'San-Pédro' },
  { id: 'sud-comoe', nom: 'Sud-Comoé', chefLieu: 'Aboisso' },
  { id: 'tchologo', nom: 'Tchologo', chefLieu: 'Ferkessédougou' },
  { id: 'tonkpi', nom: 'Tonkpi', chefLieu: 'Man' },
  { id: 'worodougou', nom: 'Worodougou', chefLieu: 'Séguéla' },
]

export function regionName(id: string): string {
  return REGIONS.find((r) => r.id === id)?.nom ?? id
}
