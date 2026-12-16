import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ChatInput } from '../chat/chat-input'
import { ChatThread, MessageBubble } from '../chat/chat-thread'
import { FloatingChatWidget } from '../chat/floating-chat-widget'
import { CitationBadge, SourceCard } from './citation'
import { AuditCard, DiffViewer } from './diff-viewer'
import { ModelSelector } from './model-selector'

describe('Seções de IA', () => {
  it('renderiza ChatThread e MessageBubble com ações de copiar, regenerar e avaliar', async () => {
    const user = userEvent.setup()
    const onCopy = vi.fn()
    const onRegenerate = vi.fn()
    const onRate = vi.fn()

    render(
      <ChatThread
        label="Histórico de atendimento"
        messages={[
          {
            id: 'm1',
            sender: 'user',
            authorName: 'Carlos',
            timestamp: '10:15',
            content: 'Qual é o prazo de entrega?',
          },
          {
            id: 'm2',
            sender: 'assistant',
            authorName: 'Assistente',
            timestamp: '10:16',
            content: 'O prazo padrão é de 3 dias úteis.',
            onCopy,
            onRegenerate,
            onRate,
          },
        ]}
      />,
    )

    expect(screen.getByRole('region', { name: 'Histórico de atendimento' })).toBeInTheDocument()
    expect(screen.getByRole('log')).toBeInTheDocument()
    expect(screen.getByText('Qual é o prazo de entrega?')).toBeInTheDocument()
    expect(screen.getByText('O prazo padrão é de 3 dias úteis.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Copiar mensagem' }))
    expect(onCopy).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Gerar resposta novamente' }))
    expect(onRegenerate).toHaveBeenCalledTimes(1)

    const likeButton = screen.getByRole('button', { name: 'Avaliar positivamente' })
    await user.click(likeButton)
    expect(onRate).toHaveBeenCalledWith('up')
    expect(likeButton).toHaveAttribute('aria-pressed', 'true')
  })

  it('exibe indicador de streaming em MessageBubble e oculta botões de ação', () => {
    render(
      <MessageBubble
        sender="assistant"
        streaming
        onCopy={vi.fn()}
        content="Processando resposta"
      />,
    )

    expect(screen.getByText('Gerando resposta...')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Copiar mensagem' })).not.toBeInTheDocument()
  })

  it('renderiza CitationBadge como botão ou link e SourceCard com domínio e trecho', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(
      <div>
        <CitationBadge index={1} label="Manual Técnico" onClick={onSelect} active />
        <CitationBadge index={2} label="Referência Externa" href="https://example.com" />
        <SourceCard
          index={1}
          title="Manual Técnico"
          domain="docs.example.com"
          excerpt="Instruções detalhadas de configuração."
          href="https://docs.example.com"
        />
      </div>,
    )

    const badgeButton = screen.getByRole('button', { name: 'Fonte 1: Manual Técnico' })
    expect(badgeButton).toHaveAttribute('aria-pressed', 'true')
    await user.click(badgeButton)
    expect(onSelect).toHaveBeenCalledTimes(1)

    const badgeLink = screen.getByRole('link', { name: 'Fonte 2: Referência Externa' })
    expect(badgeLink).toHaveAttribute('href', 'https://example.com')

    expect(screen.getByText('docs.example.com')).toBeInTheDocument()
    expect(screen.getByText('Instruções detalhadas de configuração.')).toBeInTheDocument()
  })

  it('renderiza DiffViewer / AuditCard e dispara onAccept e onReject', async () => {
    const user = userEvent.setup()
    const onAccept = vi.fn()
    const onReject = vi.fn()

    render(
      <AuditCard
        title="Correção de contraste"
        before="text-gray-400"
        after="text-am-muted"
        onAccept={onAccept}
        onReject={onReject}
      />,
    )

    expect(AuditCard).toBe(DiffViewer)
    expect(screen.getByRole('heading', { name: 'Correção de contraste' })).toBeInTheDocument()
    expect(screen.getByText('text-gray-400')).toBeInTheDocument()
    expect(screen.getByText('text-am-muted')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Aceitar' }))
    expect(onAccept).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Rejeitar' }))
    expect(onReject).toHaveBeenCalledTimes(1)
  })

  it('permite selecionar modelo em ModelSelector com teclado e clique', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <ModelSelector
        defaultValue="fast"
        onChange={onChange}
        options={[
          { id: 'fast', name: 'Modelo Rápido', description: 'Baixa latência', badge: 'Rápido' },
          { id: 'pro', name: 'Modelo Pro', description: 'Alta precisão', badge: 'Pro' },
        ]}
      />,
    )

    const fastRadio = screen.getByRole('radio', { name: /Modelo Rápido/i })
    const proRadio = screen.getByRole('radio', { name: /Modelo Pro/i })

    expect(fastRadio).toHaveAttribute('aria-checked', 'true')
    expect(proRadio).toHaveAttribute('aria-checked', 'false')

    await user.click(proRadio)
    expect(onChange).toHaveBeenCalledWith('pro')
    expect(proRadio).toHaveAttribute('aria-checked', 'true')

    proRadio.focus()
    await user.keyboard('{ArrowLeft}')
    expect(onChange).toHaveBeenLastCalledWith('fast')
  })

  it('envia mensagem pelo ChatInput e abre/fecha o FloatingChatWidget', async () => {
    const user = userEvent.setup()
    const onSend = vi.fn()

    render(<ChatInput onSend={onSend} />)
    const input = screen.getByLabelText('Mensagem para o chat')
    await user.type(input, 'Olá Ametista{Enter}')
    expect(onSend).toHaveBeenCalledWith('Olá Ametista')

    const onWidgetSend = vi.fn()
    render(
      <FloatingChatWidget
        title="Suporte"
        messages={[{ sender: 'assistant', content: 'Oi!' }]}
        onSendMessage={onWidgetSend}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Abrir Suporte' }))
    expect(screen.getByText('Oi!')).toBeVisible()
  })
})
