import { useLanguage } from '../i18n/LanguageContext.jsx'
export default function Footer() {
  const { t } = useLanguage()
  return <footer className="site-footer"><div className="container footer-inner"><strong>HotelFlow</strong><span>{t('footer.text')}</span></div></footer>
}
