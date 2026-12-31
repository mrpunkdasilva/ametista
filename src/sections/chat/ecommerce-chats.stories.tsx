import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { AiStatus } from '../../components/ai-status/ai-status'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { CopyButton } from '../../components/copy-button/copy-button'
import { PromptSuggestions } from '../../components/prompt-suggestions/prompt-suggestions'
import { Rating } from '../../components/rating/rating'
import { MedicationCard } from '../pharmacy/medication-card'
import { OrderSummaryCard } from '../pharmacy/order-summary-card'
import { PharmacyAlert } from '../pharmacy/pharmacy-alert'
import { PrescriptionBadge } from '../pharmacy/prescription-badge'
import { ChatInput } from './chat-input'
import { ChatThread, type MessageBubbleProps } from './chat-thread'
import { FloatingChatWidget } from './floating-chat-widget'

const meta: Meta = {
  title: 'Solutions/Chat/E-commerce',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '10 complete e-commerce chat options: order tracking, personal shopper, returns and exchanges, Pix payment, WhatsApp commerce style, checkout assistant, pharmacist support, post-sale rating, product comparator, and floating store widget.',
      },
    },
  },
}

export default meta

type Story = StoryObj
type ChatMsg = MessageBubbleProps & { id: string }

function OrderTrackingChatDemo() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    { id: '1', sender: 'user', content: 'Where is my order #4021?' },
    {
      id: '2',
      sender: 'assistant',
      authorName: 'Express Tracking',
      timestamp: '10:14',
      content: (
        <div className="space-y-2">
          <p>Your order #4021 went out for delivery today at 08:30 AM.</p>
          <div className="flex flex-wrap items-center gap-2 rounded-am-md border border-am-border bg-am-surface p-2.5 text-xs">
            <span>Tracking code: BR98214402</span>
            <CopyButton value="BR98214402" size="sm" label="Copy code" />
          </div>
        </div>
      ),
    },
  ])

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-6 sm:p-8">
      <ChatThread label="Order tracking" messages={messages} />
      <ChatInput
        placeholder="Check another order..."
        onSend={(text) =>
          setMessages((prev) => [
            ...prev,
            { id: String(Date.now()), sender: 'user', content: text },
          ])
        }
      />
    </div>
  )
}

export const OrderTrackingSupport: Story = {
  render: () => <OrderTrackingChatDemo />,
}

function ProductRecommendationDemo() {
  const [added, setAdded] = useState(false)

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-6 sm:p-8">
      <ChatThread
        label="Shopping assistant"
        messages={[
          { id: '1', sender: 'user', content: 'I am looking for daily Vitamin D.' },
          {
            id: '2',
            sender: 'assistant',
            authorName: 'Store Advisor',
            content: (
              <div className="space-y-3">
                <p>I recommend this great value option:</p>
                <div className="max-w-xs">
                  <MedicationCard
                    name="Vitamin D3 2000IU"
                    dosage="30 capsules"
                    category="Referência"
                    prescription="none"
                    price="$12.90"
                    onAddToCart={() => setAdded(true)}
                  />
                </div>
                {added ? <Badge tone="success">Added to bag</Badge> : null}
              </div>
            ),
          },
        ]}
      />
      <ChatInput placeholder="Ask for another recommendation..." onSend={() => {}} />
    </div>
  )
}

export const ProductRecommendation: Story = {
  render: () => <ProductRecommendationDemo />,
}

function ReturnsAndExchangesDemo() {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-6 sm:p-8">
      <ChatThread
        label="Returns and exchanges"
        messages={[
          { id: '1', sender: 'user', content: 'I need to exchange an item from order #3910.' },
          {
            id: '2',
            sender: 'assistant',
            authorName: 'Returns Center',
            content: selected
              ? `Reason "${selected}" recorded. We generated your free return shipping label.`
              : 'Select the reason for your return below so we can generate your free shipping label:',
          },
        ]}
      />
      <PromptSuggestions
        items={[
          { id: 'damaged', label: 'Damaged product' },
          { id: 'wrong', label: 'Wrong item' },
          { id: 'regret', label: '7-day return window' },
        ]}
        onSelect={(item) => setSelected(item.label)}
      />
      <ChatInput placeholder="Provide more details..." onSend={() => {}} />
    </div>
  )
}

export const ReturnsAndExchanges: Story = {
  render: () => <ReturnsAndExchangesDemo />,
}

export const PixPaymentSupport: Story = {
  render: () => (
    <div className="mx-auto max-w-2xl space-y-4 p-6 sm:p-8">
      <ChatThread
        label="Pix payment"
        messages={[
          { id: '1', sender: 'user', content: 'My Pix code expired, can you generate a new one?' },
          {
            id: '2',
            sender: 'assistant',
            authorName: 'Billing',
            content: (
              <div className="space-y-2">
                <p>Sure! Here is your new Pix code valid for 30 minutes:</p>
                <div className="flex items-center justify-between gap-2 rounded-am-md border border-am-border bg-am-surface p-2.5 text-xs">
                  <span className="truncate font-mono">
                    00020126580014br.gov.bcb.pix0136ametista
                  </span>
                  <CopyButton value="00020126580014br.gov.bcb.pix0136ametista" size="sm" />
                </div>
              </div>
            ),
          },
        ]}
      />
      <ChatInput placeholder="Send receipt or question..." allowAttachments onSend={() => {}} />
    </div>
  ),
}

export const CommercialMessagingStyle: Story = {
  render: () => (
    <div className="mx-auto max-w-md space-y-4 rounded-am-lg border border-am-border bg-am-surface-muted p-4 sm:p-6">
      <div className="flex items-center justify-between border-b border-am-border pb-3">
        <div>
          <h2 className="text-sm font-bold">Opala Store Support</h2>
          <p className="text-xs text-am-success">Online • Replies in 1 min</p>
        </div>
        <Badge tone="primary">Sales</Badge>
      </div>
      <ChatThread
        label="Quick sales"
        messages={[
          {
            id: '1',
            sender: 'assistant',
            timestamp: '11:02',
            content: 'Hi! We offer free shipping today over $49.',
          },
          {
            id: '2',
            sender: 'user',
            timestamp: '11:03',
            content: 'Do you offer same-day delivery?',
          },
          {
            id: '3',
            sender: 'assistant',
            timestamp: '11:03',
            content: 'Yes, for orders confirmed before 3:00 PM!',
          },
        ]}
      />
      <ChatInput placeholder="Message..." onSend={() => {}} />
    </div>
  ),
}

export const CheckoutAssistant: Story = {
  render: () => (
    <div className="mx-auto grid max-w-5xl gap-6 p-6 sm:p-8 lg:grid-cols-12">
      <div className="flex flex-col justify-between gap-4 rounded-am-lg border border-am-border bg-am-surface p-5 lg:col-span-7">
        <ChatThread
          label="Checkout questions"
          messages={[
            {
              id: '1',
              sender: 'assistant',
              content: 'Can I help apply a coupon or calculate shipping?',
            },
            {
              id: '2',
              sender: 'user',
              content: 'Is there an active coupon for first-time buyers?',
            },
            {
              id: '3',
              sender: 'assistant',
              content: 'Use code WELCOME10 in the summary on the right for $10 off.',
            },
          ]}
        />
        <ChatInput placeholder="Ask about delivery..." onSend={() => {}} />
      </div>
      <div className="lg:col-span-5">
        <OrderSummaryCard
          items={[{ id: '1', name: 'Dipyrone 500mg', quantity: 2, price: '$8.90' }]}
          subtotal="$17.80"
          discount="- $10.00"
          shipping="Free"
          total="$7.80"
          onApplyCoupon={() => {}}
          onCheckout={() => {}}
        />
      </div>
    </div>
  ),
}

export const PharmacistSupport: Story = {
  render: () => (
    <div className="mx-auto max-w-2xl space-y-4 p-6 sm:p-8">
      <PharmacyAlert
        type="pharmacist"
        title="Licensed Pharmacist Channel"
        description="Upload your digital prescription or ask questions about drug interactions."
      />
      <ChatThread
        label="Pharmacist guidance"
        messages={[
          {
            id: '1',
            sender: 'assistant',
            authorName: 'Dr. Camila',
            content: (
              <div className="space-y-2">
                <PrescriptionBadge type="simple" />
                <p>Prescription verified! You can now complete your antibiotic purchase.</p>
              </div>
            ),
          },
        ]}
      />
      <ChatInput
        allowAttachments
        placeholder="Send prescription or question..."
        onSend={() => {}}
      />
    </div>
  ),
}

function PostSaleRatingDemo() {
  const [rating, setRating] = useState(4)

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-6 sm:p-8">
      <ChatThread
        label="Satisfaction survey"
        messages={[
          {
            id: '1',
            sender: 'assistant',
            authorName: 'Post-sale',
            content: (
              <div className="space-y-3">
                <p>Your order arrived! How would you rate today&apos;s delivery?</p>
                <Rating label="Delivery rating" value={rating} onChange={setRating} />
              </div>
            ),
          },
        ]}
      />
      <ChatInput placeholder="Leave an optional comment..." onSend={() => {}} />
    </div>
  )
}

export const PostSaleRating: Story = {
  render: () => <PostSaleRatingDemo />,
}

export const ProductComparator: Story = {
  render: () => (
    <div className="mx-auto max-w-3xl space-y-4 p-6 sm:p-8">
      <ChatThread
        label="Smart comparator"
        messages={[
          {
            id: '1',
            sender: 'user',
            content: 'What is the difference between Generic and Brand-name Dipyrone?',
          },
          {
            id: '2',
            sender: 'assistant',
            authorName: 'AI Comparator',
            content: (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-am-md border border-am-border bg-am-surface p-3 text-xs">
                  <p className="font-bold">Generic • $6.90</p>
                  <p className="mt-1 text-am-muted">Same active ingredient and bioequivalence.</p>
                </div>
                <div className="rounded-am-md border border-am-primary bg-am-surface-selected p-3 text-xs">
                  <p className="font-bold">Brand-name • $12.90</p>
                  <p className="mt-1 text-am-muted">Original brand with scored blister pack.</p>
                </div>
              </div>
            ),
          },
        ]}
      />
      <AiStatus state="idle" detail="Ready to compare more items" />
      <ChatInput placeholder="Compare other products..." onSend={() => {}} />
    </div>
  ),
}

export const FloatingStoreWidget: Story = {
  render: () => (
    <div className="mx-auto flex max-w-4xl items-end justify-between gap-6 p-6 sm:p-8">
      <div className="space-y-2">
        <h2 className="text-lg font-bold">Ametista Online Store</h2>
        <p className="text-sm text-am-muted">
          Example of the floating widget in the corner of the store.
        </p>
        <Button variant="secondary" size="sm">
          Continue shopping
        </Button>
      </div>
      <FloatingChatWidget
        defaultOpen
        title="Store Help"
        subtitle="Automated support"
        messages={[
          {
            id: '1',
            sender: 'assistant',
            content: 'Hello! Need help with shipping, coupons, or tracking?',
          },
        ]}
        onSendMessage={() => {}}
      />
    </div>
  ),
}
