import { createContext, useContext, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../i18n/LanguageContext.jsx'

const TabsContext = createContext(null)

// Compound component: each group owns its controlled value and link builder.
// Child items consume that contract, so callers may compose any group of options.
function TabsGroup({ label, value, linkFor, children }) {
  const { t } = useLanguage()
  const context = useMemo(() => ({ value, linkFor }), [value, linkFor])
  return <TabsContext.Provider value={context}>
    <nav className="catalog-tabs" aria-label={t(label)}>{children}</nav>
  </TabsContext.Provider>
}

function TabItem({ id, label }) {
  const { t } = useLanguage()
  const context = useContext(TabsContext)
  if (!context) throw new Error('TabItem requires TabsGroup')
  return <Link to={context.linkFor(id)} aria-current={id === context.value ? 'page' : undefined}>{t(label)}</Link>
}

export const CatalogTabGroup = Object.assign(TabsGroup, { Item: TabItem })

export default function CatalogTabs({ label, options, value, linkFor }) {
  return (
    <CatalogTabGroup label={label} value={value} linkFor={linkFor}>
      {options.map(option => <CatalogTabGroup.Item key={option.id || 'all'} id={option.id} label={option.label} />)}
    </CatalogTabGroup>
  )
}
