import { MagnifyingGlass, X } from '@phosphor-icons/react'
import type { RefObject } from 'react'

interface Props {
  input: RefObject<HTMLInputElement | null>
  query: string
  onQuery: (query: string) => void
  spellings: string[]
  chosen: string
  onChoose: (name: string) => void
  examples: string[]
}

const Chips = ({ names, chosen, onChoose }: { names: string[]; chosen?: string; onChoose: (name: string) => void }) => (
  <>
    {names.map(name => (
      <button key={name} type="button" className="chip" aria-pressed={name === chosen} onClick={() => onChoose(name)}>{name}</button>
    ))}
  </>
)

export const SearchBar = ({ input, query, onQuery, spellings, chosen, onChoose, examples }: Props) => (
  <div className="search">
    <label className="field">
      <MagnifyingGlass size={26} weight="bold" aria-hidden />
      <input
        ref={input}
        value={query}
        onChange={event => onQuery(event.target.value)}
        placeholder="Bhosale or भोसले"
        aria-label="Family name, in English or Marathi"
        autoComplete="off"
        spellCheck={false}
      />
      {query && <button type="button" title="Clear the name" aria-label="Clear the name" onClick={() => onQuery('')}><X size={22} weight="bold" /></button>}
    </label>
    <div className="chips">
      <span>{query ? 'Spelled' : 'Try'}</span>
      {query ? <Chips names={spellings} chosen={chosen} onChoose={onChoose} /> : <Chips names={examples} onChoose={onQuery} />}
    </div>
  </div>
)
