export type FilterType = 'SLIDER' | 'CHECKBOX'

export interface SliderFilterData {
  min: number
  max: number
  stepCount: number
}

export interface CheckboxFilterOption {
  code: string | number
  value: string
}

export interface FilterDefinition {
  type: FilterType
  title: string
  keyName: string
  keySuffix: string
  customKeyName?: string
  data: SliderFilterData | CheckboxFilterOption[]
}

export type FilterResponse = FilterDefinition[] 