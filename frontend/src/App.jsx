import { useState, useEffect } from 'react'
import axios from 'axios'
import { useForm } from 'react-hook-form'

function App() {

  const api = axios.create({
    baseURL: 'http://localhost:3000',
  })

  const [editingOrder, setEditingOrder] = useState(false)

  const {
    register: registerClient,
    handleSubmit: handleSubmitClient,
    reset: resetClient,
    formState: { isSubmitting: isSubmittingClient, errors: errorsClient },
  } = useForm()

  const {
    register: registerOrder,
    handleSubmit: handleSubmitOrder,
    reset: resetOrder,
    formState: { isSubmitting: isSubmittingOrder, errors: errorsOrder },
  } = useForm()

  const [orders, setOrders] = useState([])
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getInicialData = async () => {
      try {
        const [ordersResponse, clientsResponse] = await Promise.all([
          api.get('/orders'), api.get('/clients')
        ])
        setOrders(ordersResponse.data)
        setClients(clientsResponse.data)
      } catch (error) {
        console.log('Erro ao buscar pedidos', error)
      } finally {
        setLoading(false)
      }
    }
    getInicialData()
  }, [])

  //botao edicao
  const handleStartEdit = (order) => {
    setEditingOrder(order)
    resetOrder({
      clientId: order.clientId,
      description: order.description,
      value: order.value,
      status: order.status,
    })
  }

  //delete order
  const handleDeleteOrder = async (id) => {
    const response = await api.delete(`/orders/${id}`)
    setOrders((prev) => prev.filter((order) => order.id != id))
  }


  //cadastro cliente
  async function onCreateClient(data) {
    try {
      const response = await api.post('/clients', data)
      setClients((prev) => [...prev, response.data])
      resetClient()
    } catch (error) {
      console.error('Erro ao cadastrar cliente:', error)
      alert('Não foi possível cadastrar o cliente.')
    }
  }


  // cadastro pedido
  async function onCreateOrder(data) { //server para create e edit
    const payload = {
      description: data.description,
      value: Number(data.value),
      clientId: Number(data.clientId),
      status: data.status
    }

    try {
      if (editingOrder) { //edit -> clica no botao de edit e envia o id como parametro
        const response = await api.patch(`/orders/${editingOrder.id}`, payload)
        setOrders((prev) => prev.map((item) => item.id == editingOrder.id ? response.data : item))
      } else { //create
        const response = await api.post('/orders/', payload)
        setOrders((prev) => [response.data, ...prev])
      }
      setEditingOrder(null)
      resetOrder({
        clientId: '',
        description: '',
        value: '',
        status: 'PENDING'
      })
    } catch (error) {
      console.error('Erro ao cadastrar pedido:', error)
      alert('Não foi possível cadastrar o pedido.', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6 md:p-10 text-gray-800">
      <div className="max-w-5xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold text-gray-900">Gestão de Pedidos</h1>
          <p className="text-sm text-gray-500">Cadastre clientes e acompanhe pedidos em tempo real</p>
        </header>

        {/* Seção de Formulários (2 Colunas no Desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Formulário de Cliente */}
          <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Novo Cliente</h2>
            <form onSubmit={handleSubmitClient(onCreateClient)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                <input
                  type="text"
                  placeholder="Ex: Ana Paula"
                  {...registerClient('name', { required: true })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errorsClient.name && (
                  <span className="text-red-500 text-xs mt-1 block">
                    Nome do cliente obrigatório
                  </span>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                <input
                  type="text"
                  placeholder="Ex: (43) 99999-8888"
                  {...registerClient('phone', { required: true })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errorsClient.phone && (
                  <span className="text-red-500 text-xs mt-1 block">
                    Telefone obrigatório
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmittingClient}
                className="w-full bg-gray-900 hover:bg-gray-800 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
              >
                {isSubmittingClient ? 'Salvando...' : 'Cadastrar Cliente'}
              </button>
            </form>
          </section>

          {/* Formulário de Pedido */}
          <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Novo Pedido</h2>
            <form onSubmit={handleSubmitOrder(onCreateOrder)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                <select
                  {...registerOrder('clientId', { required: true })}//recebe o valor do id de acordo com o cliente clicado
                  defaultValue=""
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="" disabled>
                    Selecione um cliente...
                  </option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name} ({client.phone})
                    </option>
                  ))}
                </select>
                {errorsOrder.clientId && (
                  <span className="text-red-500 text-xs mt-1 block">
                    Telefone obrigatório
                  </span>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <input
                  type="text"
                  placeholder="Ex: 2 caixas de brownies gourmet"
                  {...registerOrder('description', { required: true })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errorsOrder.description && (
                  <span className="text-red-500 text-xs mt-1 block">
                    Descrição obrigatória
                  </span>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Ex: 85.50"
                  {...registerOrder('value', { required: true, min: 0.01 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errorsOrder.value && (
                  <span className="text-red-500 text-xs mt-1 block">
                    Preço obrigatório
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmittingOrder || clients.length === 0}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
              >
                {isSubmittingOrder ? 'Registrando...' : 'Criar Pedido'}
              </button>
            </form>
          </section>
        </div>

        {/* Listagem de Pedidos */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">Pedidos Registrados</h2>
            <span className="text-sm text-gray-500">{orders.length} pedido(s)</span>
          </div>

          {loading ? (
            <p className="text-gray-500">Carregando dados...</p>
          ) : orders.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-dashed border-gray-300 text-center text-gray-500">
              Nenhum pedido cadastrado ainda.
            </div>
          ) : (
            <div className="grid gap-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{order.description}</h3>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Cliente:{' '}
                      <span className="font-medium text-gray-700">{order.client?.name}</span> •{' '}
                      {order.client?.phone}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                    <span className="text-lg font-bold text-gray-900">
                      {Number(order.value).toLocaleString('pt-BR', {
                        style: 'currency',
                        currency: 'BRL',
                      })}
                    </span>
                    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                      {order.status}
                    </span>
                  </div>
                  <div className="flex gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(order)}
                      className="px-3 py-1 text-xs font-medium bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(order.id)}
                      className="px-3 py-1 text-xs font-medium bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
                    >
                      Excluir
                    </button>
                  </div>
                </div>

              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default App
