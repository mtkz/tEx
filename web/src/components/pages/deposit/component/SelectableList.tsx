'use client'
import { cn } from "@/lib/utils"
import React from "react"
import { useTranslation } from "react-i18next"

interface ClassNamesT {
  base?: string
  emptyMessageWrapper?: string
  listItem?: string
}

interface SelectableListProps<T> {
  items: T[]
  keyProp: keyof T // property to use as unique key AND value
  display: (item: T, isSelected: boolean) => React.ReactNode
  onSelect: ({ value, item }: { value?: T[keyof T]; item?: T }) => void
  emptyMessage?: string
  selectedValue?: T[keyof T] // parent-controlled selected value
  classNames?: ClassNamesT,
  variant?: 'faded' | 'boardred',
}

export function SelectableList<T extends object>({
  items,
  keyProp,
  display,
  onSelect,
  emptyMessage,
  selectedValue,
  classNames,
  variant
}: SelectableListProps<T>) {

  const {t} = useTranslation('dashboard')

  return (
    <ul className={cn("max-h-64 overflow-auto table-scrollbar", classNames?.base)}>
      {!items?.length ? (
        <li className={cn("p-4 text-foreground-400 text-center", classNames?.emptyMessageWrapper)}>{emptyMessage || t('selectableList.empty')}</li>
      ) : (
        items.map((item) => {
          const value = item[keyProp]
          const isSelected = selectedValue !== undefined && value === selectedValue

          return (
            <li
              key={String(item[keyProp])}
              className={cn('cursor-pointer rounded-small hover:bg-default-surface', 'px-3 py-2', variant === 'boardred' && 'p-0.5', isSelected ? variant === 'boardred' ? 'bg-primary hover:bg-primary' : "bg-primary/20 hover:bg-primary/20" : "", classNames?.listItem)}
              onClick={() => onSelect({ value, item })}
            >
              {display(item, isSelected)}
            </li>
          )
        })
      )}
    </ul>
  )
}