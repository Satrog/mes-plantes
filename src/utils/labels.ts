import type { PotCategory } from '../types/models'

export function potCategoryLabel(category: PotCategory): string {
  switch (category) {
    case 'grow_pot':
      return 'Pot de culture'
    case 'cache_pot':
      return 'Cache-pot'
    case 'saucer':
      return 'Soucoupe'
  }
}

export function potCategoryPlural(category: PotCategory): string {
  switch (category) {
    case 'grow_pot':
      return 'Pots de culture'
    case 'cache_pot':
      return 'Cache-pots'
    case 'saucer':
      return 'Soucoupes'
  }
}
