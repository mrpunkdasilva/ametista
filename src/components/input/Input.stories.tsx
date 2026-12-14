import type { Meta, StoryObj } from '@storybook/react-vite'
import { Calendar, Globe, Lock, Mail, Phone, Search } from 'lucide-react'
import { Input } from './Input'

const meta = {
  title: 'Componentes/Formulários/Input',
  component: Input,
  tags: ['autodocs'],
  args: { label: 'E-mail', placeholder: 'voce@empresa.com', type: 'email' },
  parameters: {
    docs: {
      description: {
        component:
          'Campo estilizado com espaçamento interno confortável, variantes (`default`, `filled`), tamanhos (`sm`, `md`, `lg`), prefixo/sufixo e suporte completo aos tipos nativos do HTML5.',
      },
    },
  },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}

export const VariantesETamanhos: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <Input label="Tamanho pequeno (sm)" size="sm" placeholder="Texto compacto" />
      <Input label="Tamanho padrão (md)" size="md" placeholder="Texto padrão" />
      <Input label="Tamanho grande (lg)" size="lg" placeholder="Texto em destaque" />
      <Input
        label="Variante preenchida (filled)"
        variant="filled"
        placeholder="Superfície suave"
      />
    </div>
  ),
}

export const Obrigatorio: Story = {
  args: { required: true, hint: 'Usamos este e-mail para confirmação.' },
}

export const ComErro: Story = {
  args: { defaultValue: 'email-invalido', error: 'Informe um e-mail válido.' },
}

export const ComPrefixoESufixo: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <Input
        label="E-mail"
        type="email"
        placeholder="voce@empresa.com"
        prefix={<Mail aria-hidden="true" className="size-4" />}
      />
      <Input
        label="Buscar no catálogo"
        type="search"
        placeholder="Digite o nome do produto..."
        prefix={<Search aria-hidden="true" className="size-4" />}
      />
      <Input
        label="Valor unitário"
        type="number"
        placeholder="0,00"
        prefix={<span className="text-xs font-semibold">R$</span>}
        suffix={<span className="text-xs">BRL</span>}
      />
    </div>
  ),
}

export const TodosOsTiposHTML: Story = {
  render: () => (
    <div className="grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Input label="Texto (text)" type="text" placeholder="Nome completo" />
      <Input
        label="E-mail (email)"
        type="email"
        placeholder="contato@opala.com"
        prefix={<Mail aria-hidden="true" className="size-4" />}
      />
      <Input
        label="Senha (password)"
        type="password"
        defaultValue="segredo123"
        prefix={<Lock aria-hidden="true" className="size-4" />}
      />
      <Input label="Número (number)" type="number" min={0} max={100} defaultValue={12} />
      <Input
        label="Telefone (tel)"
        type="tel"
        placeholder="(11) 99999-9999"
        prefix={<Phone aria-hidden="true" className="size-4" />}
      />
      <Input
        label="URL (url)"
        type="url"
        placeholder="https://opala.com.br"
        prefix={<Globe aria-hidden="true" className="size-4" />}
      />
      <Input
        label="Busca (search)"
        type="search"
        placeholder="Pesquisar..."
        prefix={<Search aria-hidden="true" className="size-4" />}
      />
      <Input
        label="Data (date)"
        type="date"
        prefix={<Calendar aria-hidden="true" className="size-4" />}
      />
      <Input label="Hora (time)" type="time" />
      <Input label="Data e hora (datetime-local)" type="datetime-local" />
      <Input label="Mês (month)" type="month" />
      <Input label="Semana (week)" type="week" />
      <Input label="Arquivo (file)" type="file" />
      <Input label="Cor (color)" type="color" defaultValue="#6d28d9" />
      <Input label="Intervalo (range)" type="range" min={0} max={100} defaultValue={65} />
    </div>
  ),
}

export const Desabilitado: Story = { args: { disabled: true, defaultValue: 'Campo bloqueado' } }
