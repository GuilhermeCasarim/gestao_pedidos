import { useState, useEffect } from 'react'
import axios from 'axios'

function App() {

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getOrders = async () => {
      try {
        const response = await axios.get('http://localhost:3000/orders')
        setOrders(response.data)
      } catch (error) {
        console.log('Erro ao buscar pedidos', error)
      } finally {
        setLoading(false)
      }
    }
    getOrders()
  }, [])

  return (
    <>
    
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Pedidos</h1>

          {loading ? (
            <p className="text-gray-500">Carregando pedidos...</p>
          ) : orders.length === 0 ? (
            <p className="text-gray-500">Nenhum pedido encontrado.</p>
          ) : (
            <div className="grid gap-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 flex justify-between items-center"
                >
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {order.description}
                    </h2>
                    <p className="text-sm text-gray-500">
                      Cliente: <span className="font-medium text-gray-700">{order.client?.name}</span> ({order.client?.phone})
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-lg font-bold text-gray-800 block">
                      R$ {Number(order.value).toFixed(2)}
                    </span>
                    <span className="inline-block mt-1 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default App
