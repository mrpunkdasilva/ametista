import { createAmetistaIcon } from '../../icon'

export const CpuIcon = createAmetistaIcon('CpuIcon', () => (
  <>
    <rect x="6" y="6" width="12" height="12" rx="2" />
    <rect x="9.5" y="9.5" width="5" height="5" rx="0.5" />
    <path d="M9 2V6M15 2V6M9 18V22M15 18V22" />
    <path d="M2 9H6M2 15H6M18 9H22M18 15H22" />
  </>
))
