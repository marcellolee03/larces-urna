interface categoria {
  titulo: string,
  descricao?: string,
  candidatos: string[]
}

export const data: categoria[] = [
  {
    titulo: 'Larces Cachaça 2026',
    candidatos: [
      'Ramon',
      'Maria Clara',
      'Malu',
      'Humberto'
    ]
  },
  {
    titulo: 'Valderverso',
    candidatos: [
      'Valderlancha',
      'Valderlombra',
      'Valderlanche',
      'Balderlan',
    ]
  }
]
