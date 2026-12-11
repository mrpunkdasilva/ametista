import { render } from '@testing-library/react'
import { describe, it } from 'vitest'
import { Alert } from '../../components/alert/Alert'
import { Badge } from '../../components/badge/Badge'
import { Button } from '../../components/button/Button'
import { Checkbox } from '../../components/checkbox/Checkbox'
import { Input } from '../../components/input/Input'
import { Pagination } from '../../components/pagination/Pagination'
import { Progress } from '../../components/progress/Progress'
import { RadioGroup } from '../../components/radio-group/RadioGroup'
import { Select } from '../../components/select/Select'
import { Switch } from '../../components/switch/Switch'
import { Tabs } from '../../components/tabs/Tabs'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { skins } from '../../theme/skins'
import { expectNoA11yViolations } from '../a11y'

function Gallery() {
  return (
    <main className="flex flex-col gap-4">
      <h1>Verificação de acessibilidade</h1>
      <Button>Continuar</Button>
      <Input label="E-mail" type="email" hint="Usado para contato" />
      <Checkbox label="Aceito os termos" />
      <Switch label="Notificações" />
      <RadioGroup
        label="Entrega"
        options={[
          { label: 'Retirada', value: 'retirada' },
          { label: 'Domicílio', value: 'entrega' },
        ]}
      />
      <Select
        label="Cidade"
        options={[
          { label: 'Francisco Morato', value: 'fm' },
          { label: 'Franco da Rocha', value: 'fr' },
        ]}
      />
      <Tabs
        label="Detalhes"
        items={[
          { value: 'um', label: 'Um', content: 'Primeiro painel' },
          { value: 'dois', label: 'Dois', content: 'Segundo painel' },
        ]}
      />
      <Alert tone="success" title="Salvo">
        Alterações aplicadas.
      </Alert>
      <Badge>Ativo</Badge>
      <Progress label="Envio" value={50} />
      <Pagination totalPages={3} />
    </main>
  )
}

describe.each(skins)('acessibilidade no skin %s', (skin) => {
  it('não apresenta violações automáticas do axe', async () => {
    const { container } = render(
      <ThemeProvider skin={skin}>
        <Gallery />
      </ThemeProvider>,
    )

    await expectNoA11yViolations(container)
  })
})
