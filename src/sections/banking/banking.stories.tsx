import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowRightLeft, Barcode, CreditCard, PiggyBank, QrCode, Smartphone } from 'lucide-react'
import { Button } from '../../components/button/button'
import { ParallaxCarousel } from '../../components/carousel/parallax-carousel'
import { Stagger } from '../../components/motion/stagger'
import { Section } from '../layouts/section'
import { BalanceCard } from './balance-card'
import { BankCard } from './bank-card'
import { BankCard3D } from './bank-card-3d'
import { CreditLimitCard } from './credit-limit-card'
import { PixKeyCard } from './pix-key-card'
import { QuickActionsGrid } from './quick-actions-grid'
import { TransactionList } from './transaction-list'

const meta = {
  title: 'Solutions/Banking/Cards & Account',
  component: BankCard,
  subcomponents: {
    BankCard3D,
    BalanceCard,
    CreditLimitCard,
    PixKeyCard,
    QuickActionsGrid,
    TransactionList,
  },
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Financial and banking components for displaying cards, privacy-masked balance, credit limit, quick actions, transaction history, and Pix keys.',
      },
    },
  },
} satisfies Meta<typeof BankCard>

export default meta

type Story = StoryObj

export const BankCards: Story = {
  render: () => (
    <div className="mx-auto grid max-w-6xl gap-6 p-6 sm:p-8 md:grid-cols-3">
      <BankCard
        holderName="Maria Oliveira"
        last4="4821"
        fullNumber="5412 7512 3412 4821"
        expiry="08/29"
        cvv="349"
        brand="mastercard"
        type="Crédito"
        variant="primary"
      />
      <BankCard
        holderName="Maria Oliveira"
        last4="9014"
        fullNumber="4111 1111 2222 9014"
        expiry="11/28"
        cvv="812"
        brand="visa"
        type="Virtual"
        variant="dark"
      />
      <BankCard
        holderName="Maria Oliveira"
        last4="3307"
        expiry="03/27"
        brand="elo"
        type="Débito"
        status="blocked"
        variant="gradient"
      />
    </div>
  ),
}

export const Interactive3DCards: Story = {
  render: () => (
    <Section
      eyebrow="Interactive Cards"
      title="3D cards with tilt, glare, and back view"
      description="Hover to tilt in 3D perspective and click the flip button to view the CVV on the back."
      surface="muted"
    >
      <Stagger className="grid grid-cols-1 justify-items-center gap-6 md:grid-cols-3">
        <BankCard3D
          holderName="MARIA OLIVEIRA"
          last4="4821"
          fullNumber="5412 7512 3412 4821"
          expiry="08/29"
          cvv="349"
          brand="mastercard"
          type="Crédito"
          variant="gradient"
        />
        <BankCard3D
          holderName="MARIA OLIVEIRA"
          last4="9014"
          fullNumber="4111 1111 2222 9014"
          expiry="11/28"
          cvv="812"
          brand="visa"
          type="Virtual"
          variant="dark"
        />
        <BankCard3D
          holderName="MARIA OLIVEIRA"
          last4="7720"
          fullNumber="6363 6800 1122 7720"
          expiry="05/30"
          cvv="908"
          brand="elo"
          type="Débito"
          variant="platinum"
        />
      </Stagger>
    </Section>
  ),
}

export const CardsParallaxCarousel: Story = {
  render: () => (
    <Section
      eyebrow="Digital Wallet"
      title="Parallax overlapping carousel"
      description="Browse account cards with depth and layered transitions."
    >
      <ParallaxCarousel
        ariaLabel="Wallet cards"
        defaultIndex={1}
        items={[
          <BankCard3D
            key="c1"
            holderName="MARIA OLIVEIRA"
            last4="4821"
            fullNumber="5412 7512 3412 4821"
            expiry="08/29"
            cvv="349"
            brand="mastercard"
            type="Crédito"
            variant="primary"
          />,
          <BankCard3D
            key="c2"
            holderName="MARIA OLIVEIRA"
            last4="9014"
            fullNumber="4111 1111 2222 9014"
            expiry="11/28"
            cvv="812"
            brand="visa"
            type="Virtual"
            variant="gradient"
          />,
          <BankCard3D
            key="c3"
            holderName="MARIA OLIVEIRA"
            last4="3307"
            expiry="03/27"
            brand="elo"
            type="Débito"
            variant="dark"
          />,
          <BankCard3D
            key="c4"
            holderName="MARIA OLIVEIRA"
            last4="7720"
            expiry="05/30"
            brand="visa"
            type="Crédito"
            variant="platinum"
          />,
        ]}
      />
    </Section>
  ),
}

export const BalanceAndQuickActions: Story = {
  render: () => (
    <div className="flex max-w-2xl flex-col gap-5">
      <BalanceCard
        balance="$12,480.90"
        yieldText="+ $84.32 this month (5.2% APY)"
        actions={
          <>
            <Button size="sm">Transfer</Button>
            <Button size="sm" variant="secondary">
              Deposit
            </Button>
          </>
        }
      />
      <QuickActionsGrid
        items={[
          { id: 'pix', label: 'Pix Hub', icon: <QrCode className="size-5" /> },
          { id: 'pay', label: 'Pay bill', icon: <Barcode className="size-5" /> },
          { id: 'transfer', label: 'Transfer', icon: <ArrowRightLeft className="size-5" /> },
          { id: 'topup', label: 'Top up', icon: <Smartphone className="size-5" /> },
          { id: 'cards', label: 'Cards', icon: <CreditCard className="size-5" /> },
          { id: 'savings', label: 'Savings', icon: <PiggyBank className="size-5" /> },
        ]}
      />
    </div>
  ),
}

export const LimitAndPixKeys: Story = {
  render: () => (
    <div className="mx-auto grid max-w-5xl items-start gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_1.2fr]">
      <CreditLimitCard
        used={3450}
        limit={10000}
        currentInvoice="$1,890.40"
        dueDate="May 15"
      />
      <div className="flex flex-col gap-3">
        <PixKeyCard keyType="CPF" keyValue="123.456.789-00" />
        <PixKeyCard keyType="E-mail" keyValue="maria.oliveira@example.com" />
        <PixKeyCard keyType="Aleatória" keyValue="8f3a1c2d-9b4e-4d1a-a123-9876543210ab" />
      </div>
    </div>
  ),
}

export const TransactionStatement: Story = {
  render: () => (
    <div className="max-w-2xl">
      <TransactionList
        items={[
          {
            id: '1',
            title: 'Salary deposit',
            category: 'Transfer',
            date: 'Today, 09:15',
            amount: '+ $6,500.00',
            type: 'income',
            status: 'approved',
          },
          {
            id: '2',
            title: 'Central Pharmacy',
            category: 'Health',
            date: 'Yesterday, 18:40',
            amount: '- $142.80',
            type: 'expense',
            status: 'approved',
          },
          {
            id: '3',
            title: 'Streaming Subscription',
            category: 'Entertainment',
            date: 'May 12',
            amount: '- $39.90',
            type: 'expense',
            status: 'pending',
          },
          {
            id: '4',
            title: 'Canceled purchase',
            category: 'Refund',
            date: 'May 10',
            amount: '+ $89.00',
            type: 'income',
            status: 'refunded',
          },
        ]}
      />
    </div>
  ),
}
