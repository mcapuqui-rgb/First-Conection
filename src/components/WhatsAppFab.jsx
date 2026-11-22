import { waLink } from '../utils/whatsapp.js'
import WhatsAppIcon from './WhatsAppIcon.jsx'
export default function WhatsAppFab() {
  return <a className="fab" href={waLink('Olá, vim pelo site da First Connection e gostaria de pedir um orçamento.')} aria-label="WhatsApp"><WhatsAppIcon /></a>
}
