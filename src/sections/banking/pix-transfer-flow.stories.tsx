import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../components/button/button'
import { Box, Stack } from '../../primitives'
import { BankingPrivacyProvider } from '../../providers'
import { PixTransferFlow, type PixTransferRecipient } from './pix-transfer-flow'

const SAMPLE_RECIPIENTS: PixTransferRecipient[] = [
  {
    id: 'rec-1',
    name: 'Maria Oliveira',
    bank: 'Banco Ametista',
    keyType: 'E-mail',
    keyValue: 'maria@exemplo.com',
  },
  {
    id: 'rec-2',
    name: 'Carlos Souza',
    bank: 'Banco Opala',
    keyType: 'CPF',
    keyValue: '123.456.789-00',
  },
  {
    id: 'rec-3',
    name: 'Estúdio Jade',
    bank: 'Banco Safira',
    keyType: 'Telefone',
    keyValue: '+55 (11) 98765-4321',
  },
]

const meta: Meta<typeof PixTransferFlow> = {
  title: 'Solutions/Banking/PixTransferFlow',
  component: PixTransferFlow,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Guided 4-step Pix transfer flow covering recipient/key selection, currency input, OTP confirmation with banking privacy support, and a copyable receipt.',
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof PixTransferFlow>

export const InteractiveTransfer: Story = {
  render: () => (
    <Box className="mx-auto max-w-2xl">
      <PixTransferFlow
        recipients={SAMPLE_RECIPIENTS}
        availableBalance="R$ 8.450,00"
      />
    </Box>
  ),
}

function PrivacyDemo() {
  const [hidden, setHidden] = useState(true)

  return (
    <Box className="mx-auto max-w-2xl">
      <Stack space={4}>
        <Box>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setHidden((prev) => !prev)}
          >
            {hidden ? 'Show sensitive values' : 'Hide sensitive values'}
          </Button>
        </Box>
        <BankingPrivacyProvider hidden={hidden} onHiddenChange={setHidden}>
          <PixTransferFlow
            recipients={SAMPLE_RECIPIENTS}
            availableBalance="R$ 8.450,00"
            otpLength={4}
          />
        </BankingPrivacyProvider>
      </Stack>
    </Box>
  )
}

export const WithPrivacyProvider: Story = {
  render: () => <PrivacyDemo />,
}
